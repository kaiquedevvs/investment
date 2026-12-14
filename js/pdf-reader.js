/* Extract each page locally, using Portuguese OCR when the text layer is missing. */
(() => {
  const vendor = new URL('../vendor/', document.currentScript.src);
  const asset = path => new URL(path, vendor).href;
  const canceled = () => new DOMException('Leitura cancelada.', 'AbortError');

  function askPassword(incorrect, signal) {
    return new Promise((resolve, reject) => {
      const dialog = document.createElement('dialog');
      dialog.setAttribute('aria-labelledby', 'statement-password-title');
      dialog.style.cssText = 'margin:auto;padding:1.25rem;border:1px solid #476657;border-radius:1rem;background:#101a16;color:#fff;max-width:min(92vw,24rem)';
      dialog.innerHTML = '<form method="dialog"><h3 id="statement-password-title">Extrato protegido</h3><label>Senha do PDF<input type="password" autocomplete="off" required style="display:block;width:100%;margin:.75rem 0"></label><p></p><button type="button">Cancelar</button> <button type="submit" value="open">Abrir PDF</button></form><script src="../js/config.js"></script><script>const form=document.getElementById("contact");if(window.INV_SERVER){form.action=window.INV_SERVER+"/api/contact"}else{form.innerHTML="<p>Formulário temporariamente indisponível.</p>"}</script>';
      dialog.querySelector('p').textContent = incorrect ? 'Senha incorreta. Tente novamente.' : 'A senha é usada apenas para abrir o arquivo neste aparelho.';
      const abort = () => dialog.close();
      dialog.querySelector('button').onclick = abort;
      dialog.addEventListener('keydown', event => event.stopPropagation());
      dialog.addEventListener('close', () => {
        const value = dialog.querySelector('input').value;
        dialog.querySelector('input').value = '';
        dialog.remove();
        signal?.removeEventListener('abort', abort);
        if (dialog.returnValue === 'open') resolve(value);
        else reject(canceled());
      }, { once: true });
      document.body.append(dialog);
      dialog.showModal();
      dialog.querySelector('input').focus();
      signal?.addEventListener('abort', abort, { once: true });
      if (signal?.aborted) abort();
    });
  }

  function pageLines(items, viewport, lib) {
    const words = items.filter(item => item.str?.trim()).map(item => {
      const matrix = lib.Util.transform(viewport.transform, item.transform);
      return { text: item.str, x: matrix[4], y: matrix[5], height: Math.hypot(matrix[2], matrix[3]) || 10, width: item.width };
    }).sort((a, b) => a.y - b.y || a.x - b.x);
    const lines = [];
    for (const word of words) {
      let row = lines.at(-1);
      if (!row || Math.abs(word.y - row.y) > Math.max(1.5, Math.min(row.height, word.height) * 0.35)) {
        row = { y: word.y, height: word.height, words: [] };
        lines.push(row);
      }
      row.words.push(word);
    }
    return lines.map(row => {
      let previous;
      return row.words.sort((a, b) => a.x - b.x).map(word => {
        const gap = previous ? word.x - previous.x - previous.width : 0;
        const space = previous && gap > word.height * 0.12 ? ' ' : '';
        previous = word;
        return space + word.text;
      }).join('').trim();
    }).join('\n');
  }

  function hasMovements(text) {
    return /\d[.,]\d{2}\b/.test(text) && /\b\d{1,4}[-/.]\d{1,2}\b|\b\d{1,2}\s+(?:de\s+)?(?:jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)/i.test(text);
  }

  window.readStatementPdf = async function (buffer, progress = () => {}, signal) {
    signal?.throwIfAborted();
    const lib = await import(asset('pdfjs/pdf.min.mjs'));
    lib.GlobalWorkerOptions.workerSrc = asset('pdfjs/pdf.worker.min.mjs');
    const task = lib.getDocument({
      data: buffer, isEvalSupported: false, cMapUrl: asset('pdfjs/cmaps/'), cMapPacked: true,
      wasmUrl: asset('pdfjs/wasm/'), standardFontDataUrl: asset('pdfjs/standard_fonts/'), iccUrl: asset('pdfjs/iccs/')
    });
    let rejectStop;
    const stopped = new Promise((_, reject) => { rejectStop = reject; });
    const cancel = () => rejectStop(canceled());
    task.onPassword = async (update, reason) => {
      try { update(await askPassword(reason === lib.PasswordResponses.INCORRECT_PASSWORD, signal)); }
      catch (error) { rejectStop(error); }
    };
    signal?.addEventListener('abort', cancel, { once: true });
    let worker, closed = false, pageNumber = 0, pageCount = 0;
    async function recognize(page, viewport) {
      if (!worker) {
        const { default: ocr } = await import(asset('ocr/tesseract.mjs'));
        if (closed) throw canceled();
        worker = await ocr.createWorker('por', 1, {
          workerPath: asset('ocr/worker.min.js'), corePath: asset('ocr/tesseract-core-lstm.wasm.js'),
          langPath: asset('ocr/'), workerBlobURL: false,
          logger(event) {
            if (!closed && event.status === 'recognizing text') progress('Reconhecendo página ' + pageNumber + ' de ' + pageCount + ' · ' + Math.round(event.progress * 100) + '%');
          },
          errorHandler() { rejectStop(new Error('Falha ao carregar o reconhecimento de texto. Confira a conexão com o site e tente novamente.')); }
        });
        if (closed) { await worker.terminate(); throw canceled(); }
        await worker.setParameters({ tessedit_pageseg_mode: '6', preserve_interword_spaces: '1' });
      }
      const scale = Math.min(3, 2700 / Math.max(viewport.width, viewport.height), Math.sqrt(5000000 / (viewport.width * viewport.height)));
      const scaled = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(scaled.width);
      canvas.height = Math.ceil(scaled.height);
      try {
        await page.render({ canvasContext: canvas.getContext('2d'), viewport: scaled, background: '#fff' }).promise;
        if (closed) throw canceled();
        const result = await worker.recognize(canvas);
        return result.data.text.trim();
      } finally { canvas.width = canvas.height = 0; }
    }
    async function read() {
      const doc = await task.promise;
      const pages = [];
      pageCount = doc.numPages;
      for (pageNumber = 1; pageNumber <= pageCount; pageNumber++) {
        if (closed) throw canceled();
        progress('Lendo página ' + pageNumber + ' de ' + pageCount + '…');
        const page = await doc.getPage(pageNumber);
        const viewport = page.getViewport({ scale: 1 });
        const content = await page.getTextContent();
        let result = pageLines(content.items, viewport, lib);
        if (!hasMovements(result)) {
          const operators = await page.getOperatorList();
          const images = new Set([lib.OPS.paintImageXObject, lib.OPS.paintInlineImageXObject, lib.OPS.paintImageMaskXObject]);
          if (operators.fnArray.some(op => images.has(op)) || !result.trim()) {
            progress('Preparando leitura da imagem · página ' + pageNumber + ' de ' + pageCount + '…');
            const recognized = await recognize(page, viewport);
            if (recognized && (hasMovements(recognized) || recognized.length > result.length)) result = recognized;
          }
        }
        pages.push(result);
        page.cleanup();
      }
      return pages.join('\n\f\n');
    }
    try {
      if (signal?.aborted) cancel();
      return await Promise.race([read(), stopped]);
    } catch (error) {
      if (error.name === 'InvalidPDFException') throw new Error('PDF inválido ou incompleto. Baixe o arquivo novamente no aplicativo do banco.');
      throw error;
    } finally {
      closed = true;
      signal?.removeEventListener('abort', cancel);
      await Promise.allSettled([task.destroy(), worker?.terminate()]);
    }
  };
})();

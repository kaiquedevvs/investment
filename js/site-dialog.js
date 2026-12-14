(() => {
  const dialog = document.createElement('dialog');
  dialog.className = 'site-dialog';
  dialog.setAttribute('aria-labelledby', 'site-dialog-title');
  dialog.setAttribute('aria-describedby', 'site-dialog-message');
  dialog.innerHTML = '<form method="dialog"><h2 id="site-dialog-title"></h2><p id="site-dialog-message"></p><input aria-label="Sua resposta" inputmode="decimal"><footer><button type="button" class="btn">Cancelar</button><button class="btn primary">Continuar</button></footer></form>';
  document.body.append(dialog);
  const [cancel, accept] = dialog.querySelectorAll('button');
  const field = dialog.querySelector('input');
  let pending = Promise.resolve();

  function show(type, message, value = '') {
    const next = pending.then(() => new Promise(resolve => {
      const priorFocus = document.activeElement;
      dialog.querySelector('h2').textContent = {alert:'Aviso', confirm:'Confirmar ação', prompt:'Informe o valor'}[type];
      dialog.querySelector('p').textContent = String(message);
      field.hidden = type !== 'prompt';
      field.value = value;
      cancel.hidden = type === 'alert';
      accept.textContent = type === 'alert' ? 'Entendi' : 'Confirmar';
      dialog.returnValue = '';
      cancel.onclick = () => dialog.close();
      dialog.querySelector('form').onsubmit = event => { event.preventDefault(); dialog.close('accepted'); };
      dialog.addEventListener('close', () => {
        const accepted = dialog.returnValue === 'accepted';
        priorFocus?.focus();
        resolve(type === 'prompt' ? (accepted ? field.value : null) : accepted);
      }, {once:true});
      dialog.showModal();
      (type === 'prompt' ? field : type === 'confirm' ? cancel : accept).focus();
    }));
    pending = next;
    return next;
  }

  window.alert = message => { void show('alert', message); };
  window.siteConfirm = message => show('confirm', message);
  window.sitePrompt = (message, value) => show('prompt', message, value);
})();

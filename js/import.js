/* Leitura local de extratos e conferência antes da gravação. */
(() => {
'use strict';
const CATS=[[/uber|99 ?pop|posto|combust|estacion|pedagio|sem ?parar|ipiranga|shell/i,'Transporte'],[/mercado|supermerc|atacad|assa[ií]|ifood|rappi|restaur|padaria|lanchon|a[cç]ougue|pizza|burger|hortifruti|sacol/i,'Alimentação'],[/netflix|spotify|prime|youtube|disney|hbo|globoplay|apple\.com|google ?(one|play)|assinatura/i,'Assinaturas'],[/alugu|condom|iptu|imobili/i,'Moradia'],[/farmac|drog|unimed|consulta|hospital|clinic|laborat|dentis/i,'Saúde'],[/\bluz\b|energia|enel|cemig|[aá]gua|sabesp|copasa|internet|claro|\bvivo\b|\btim\b|\boi\b|boleto|telefon/i,'Contas'],[/escola|curso|faculdade|mensalidade|udemy|livraria/i,'Educação'],[/shopping|magazine|amazon|shopee|mercado ?livre|americanas|shein|renner|loja|aliexpress/i,'Compras'],[/cinema|\bbar\b|viagem|hotel|airbnb|ingresso|show|clube/i,'Lazer']];
const $ = selector => document.querySelector(selector);
const modal = $('#modal');
const body = $('#modalBody');
const saveButton = $('#modalSave');
const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const clean = value => String(value ?? '').replace(/\s+/g, ' ').replace(/^[|:\s–-]+|[|:\s–-]+$/g, '').trim();
const months = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const dateToken = /^(\d{4}-\d{2}-\d{2}|\d{1,2}[/.\-]\d{1,2}(?:[/.\-](?:\d{4}|\d{2}))?|\d{1,2}(?:\s+de)?[\s/-]+(?:jan\w*|fev\w*|mar[çc]?\w*|abr\w*|mai\w*|jun\w*|jul\w*|ago\w*|set\w*|out\w*|nov\w*|dez\w*)\.?(?:(?:\s+de)?[\s/-]+(?:20\d\d|19\d\d))?)(?=$|[\s|;])/i;
const summary = /^(?:saldo\b|total\b|totais\b|subtotal\b|limite (?:disponivel|utilizado)|resumo\b|valor (?:da fatura|total)|fatura (?:anterior|atual|fechada)|(?:compras|pagamentos|creditos|debitos) totais)/;
const footer = /^(?:pagina\b|pag\.\s*\d|sac\b|ouvidoria\b|extrato\b|periodo\b|agencia\b|conta\s*(?:corrente|:|n[º°])|cpf\b|cnpj\b|data\s+(?:historico|descricao|lancamento|movimento)|emitido\b|https?:|www\.|central de atendimento|\d+\s+(?:de|\/)\s+\d+$)/;
const income = /\b(recebid[oa]|recebiment\w*|salario|rendimento\w*|estorno|reembolso|cashback|deposito|resgate|credito em conta|entrada|receita|credit)\b/;
const expense = /\b(enviad[oa]|efetuad[oa]|compra|pagamento|pagto|saque|tarifa|debito|saida|despesa|debit)\b/;
const movement = /^(?:pix\b|transferencia\b|compra\b|pagamento\b|saque\b|tarifa\b|deposito\b|rendimento\b|estorno\b|ted\b|boleto\b)/;
const moneyPattern = /(?<![\d.,])(?:[+−–-]\s*)?(?:\(\s*)?(?:R\$\s*)?(?:[+−–-]\s*)?(?:\d{1,3}(?:\.\d{3})+,\d{2}|\d{1,3}(?:,\d{3})+\.\d{2}|\d+[.,]\d{2})(?:\s*\))?(?:[ \t]*[DC](?=$|[ \t|])|[-+](?=$|[ \t|]))?(?![\d.,])/gi;
function iso(year, month, day) {
  year = Number(year); month = Number(month); day = Number(day);
  if (year < 100) year += 2000;
  const time = new Date(Date.UTC(year, month-1, day));
  if (time.getUTCFullYear() !== year || time.getUTCMonth() !== month-1 || time.getUTCDate() !== day) return '';
  return time.toISOString().slice(0,10);
}
function dateOf(input, year) {
  const s = normalize(input);
  let m;
  if ((m = /^(\d{4})-(\d\d)-(\d\d)(?:$|[ t])/.exec(s)) ||
      (m = /^(\d{4})(\d\d)(\d\d)(?:\d|\[|$)/.exec(s))) return iso(m[1],m[2],m[3]);
  if ((m = /^(\d{1,2})[/.\-](\d{1,2})(?:[/.\-](\d{4}|\d{2}))?$/.exec(s))) return iso(m[3]||year,m[2],m[1]);
  if ((m = /^(\d{1,2})(?: de)?[\s/-]+([a-z]+)\.?(?:(?: de)?[\s/-]+(\d{4}))?$/.exec(s))) return iso(m[3]||year,months.indexOf(m[2].slice(0,3))+1,m[1]);
  return '';
}
function amountOf(input) {
  let s = String(input ?? '').trim().toUpperCase().replace(/R\$|\s/g,'').replace(/[−–]/g,'-');
  if (!/^[+\-(]?[\d.,]+[)DC+\-]?$/.test(s)) return null;
  const sign = /[-(D]/.test(s) ? -1 : /[+C]/.test(s) ? 1 : 0;
  s = s.replace(/[^\d.,]/g,'');
  if (/^\d{1,3}(?:[.,]\d{3})+$/.test(s)) s=s.replace(/[.,]/g,'');
  if (!/^(?:\d+|\d+[.,]\d{1,2}|\d{1,3}(?:\.\d{3})+,\d{2}|\d{1,3}(?:,\d{3})+\.\d{2})$/.test(s)) return null;
  const last = Math.max(s.lastIndexOf(','),s.lastIndexOf('.'));
  const value = Number(last<0 ? s : s.slice(0,last).replace(/[.,]/g,'')+'.'+s.slice(last+1));
  return value>0 && Number.isSafeInteger(Math.round(value*100)) ? {value,sign} : null;
}
function direction(n, description, fallback) {
  if (n.sign) return n.sign<0;
  const s=normalize(description);
  if (income.test(s)) return false;
  if (expense.test(s)) return true;
  return fallback;
}
function category(desc,out) {
  if (!out) return /sal[aá]rio/i.test(desc)?'Salário':/rendimento/i.test(desc)?'Rendimentos':'Outros';
  return (CATS.find(rule=>rule[0].test(desc)) || [])[1] || 'Outros';
}
function payment(desc,out) {
  const s=normalize(desc);
  if (/pix/.test(s)) return 'Pix';
  if (/boleto/.test(s)) return 'Boleto';
  if (/cartao de credito|compra (?:no |a )?credito/.test(s)) return 'Crédito';
  if (/transferencia|\b(ted|doc)\b/.test(s)) return 'Transferência';
  return out?'Débito':'Outro';
}
function displayName(detail) {
  // Retém o histórico quando o banco só identifica a operação.
  return clean(detail.replace(/^(?:compra (?:no |com |cart[aã]o )?(?:d[eé]bito|cr[eé]dito)|transfer[eê]ncia (?:enviada|recebida)(?: pelo pix)?|pix (?:enviado|recebido|efetuado)|pagamento (?:de boleto|efetuado))\s*(?:a|para|de)?\s*[:|–-]?\s+/i,'')) || detail;
}
function record(date, desc, n, out, extras={}) {
  const detail=clean(desc);
  return {date,desc:displayName(detail),detail,amount:n.value,out,...extras};
}
function readOFX(text) {
  const rows=[];
  for (const match of text.matchAll(/<STMTTRN>[\s\S]*?(?=<\/STMTTRN>|<STMTTRN>|<\/BANKTRANLIST>|$)/gi)) {
    const field=tag=>clean(match[0].match(new RegExp('<'+tag+'>([^<\r\n]*)','i'))?.[1]).replace(/&amp;/g,'&').replace(/&quot;/g,'"');
    const n=amountOf(field('TRNAMT')),date=dateOf(field('DTPOSTED'));
    if (!n || !date) continue;
    const name=field('NAME'),memo=field('MEMO'),type=field('TRNTYPE');
    const detail=[name,memo].filter((v,i,a)=>v && a.indexOf(v)===i).join(' · ');
    rows.push(record(date,detail,n,n.sign<0 || /^(DEBIT|PAYMENT|ATM|FEE|CHECK)$/i.test(type),{desc:name||displayName(memo),ref:field('FITID')}));
  }
  return rows;
}
function cells(text,sep) {
  const rows=[]; let row=[],cell='',quoted=false;
  for (let i=0;i<text.length;i++) {
    const ch=text[i];
    if (ch==='"') {
      if (quoted && text[i+1]==='"') {cell+='"';i++;}
      else quoted=!quoted;
    } else if (!quoted && ch===sep) {row.push(cell.trim());cell='';}
    else if (!quoted && ch==='\n') {row.push(cell.trim());rows.push(row);row=[];cell='';}
    else cell+=ch;
  }
  row.push(cell.trim());rows.push(row);
  return rows.filter(r=>r.some(Boolean));
}
function readCSV(text,year) {
  const dt=/^(?:data|date|posted date|transaction date)\b/;
  const val=/^(?:valor|amount|quantia|debito|credito|entradas?|saidas?|debit|credit|withdrawal|deposit)\b/;
  let data,header;
  for (const sep of [';','\t',',']) {
    const trial=cells(text,sep);
    const at=trial.findIndex(row=>row.some(c=>dt.test(normalize(c))) && row.some(c=>val.test(normalize(c))));
    if (at>=0) {header=trial[at].map(normalize);data=trial.slice(at+1);break;}
  }
  if (!header) {
    for (const sep of [';','\t',',']) {
      const trial=cells(text,sep),r=trial.find(r=>r.length>=3 && r.some(c=>dateOf(c,year)));
      if (!r) continue;
      const d=r.findIndex(c=>dateOf(c,year)),v=r.findIndex((c,i)=>i!==d && amountOf(c)),n=r.findIndex((c,i)=>i!==d && i!==v && /[a-zÀ-ÿ]/i.test(c));
      if (v<0 || n<0) continue;
      header=r.map((_,i)=>i===d?'data':i===v?'valor':i===n?'descricao':'');data=trial;break;
    }
  }
  if (!header) return [];
  const col=pattern=>header.findIndex(c=>pattern.test(c));
  const d=col(dt),v=col(/^(?:valor|amount|quantia)\b/),debit=col(/^(debito|saidas?|debit|withdrawal)\b/),credit=col(/^(credito|entradas?|credit|deposit)\b/);
  const name=col(/estabelecimento|beneficiario|favorecido|recebedor|merchant|payee|^nome$/),note=col(/descri|historico|titulo|title|memo|detalhe|lancamento|description/),kind=col(/^tipo|^type|natureza/);
  const rows=[];
  for (const r of data) {
    const date=dateOf(r[d],year),desc=clean(r[name]||r[note]),detail=[desc,clean(r[note])].filter((v,i,a)=>v && a.indexOf(v)===i).join(' · ');
    if (!date || summary.test(normalize(desc))) continue;
    const db=amountOf(r[debit]),cr=amountOf(r[credit]),n=db||cr||amountOf(r[v]);
    if (!n) continue;
    const out=db?true:cr?false:direction(n,(r[kind]||'')+' '+detail,header[note]==='title');
    rows.push(record(date,detail,n,out,{desc:displayName(desc)}));
  }
  return rows;
}
function readText(text,year,yearInferred) {
  const rows=[];
  let currentDate='',parts=[],group=null,flagYear=false,section=null;
  function finish() {
    if (group) {
      const detail=clean(group.parts.join(' '));
      if (!summary.test(normalize(detail))) {
        const out=direction(group.n,detail,section!=='income');
        rows.push(record(currentDate,detail,group.n,out,{yearInferred:flagYear}));
      }
    }
    parts=[];group=null;
  }
  for (let line of text.split(/\r?\n|\f/)) {
    line=line.trim().replace(/^[|\s]+/,'');
    if (!line) continue;
    const dateMatch=line.match(dateToken);
    if (dateMatch) {
      finish();
      currentDate=dateOf(dateMatch[1],year);
      flagYear=yearInferred && !/\d{4}|[/.\-]\d{2}[/.\-]\d{2}$/.test(dateMatch[1]);
      section=null;
      line=line.slice(dateMatch[0].length).trim();
      if (!line) continue;
    }
    if (!currentDate) continue;
    const label=normalize(line);
    if (summary.test(label)||footer.test(label)) {
      finish();section=/^total de entradas/.test(label)?'income':/^total de saidas/.test(label)?'expense':null;
      if (footer.test(label)) currentDate='';
      continue;
    }
    const amounts=[...line.matchAll(moneyPattern)];
    if (amounts.length) {
      if (group) finish();
      const main=amountOf(amounts[0][0]);
      if (main) {
        const name=clean(line.replace(moneyPattern,' '));
        group={parts:[...parts,name].filter(Boolean),n:main};parts=[];
      }
    } else if (group && movement.test(label)) {
      finish();parts.push(line);
    } else if (group) group.parts.push(line);
    else parts.push(line);
  }
  finish();
  return rows;
}
function yearHint(text) {
  const first=text.match(/\b(?:19|20)\d{2}\b/);
  return {year:first?+first[0]:new Date().getFullYear(),guess:!first};
}
async function parse(file,paste,progress,signal) {
  let text=paste;
  const pdf=file && (/\.pdf$/i.test(file.name) || file.type==='application/pdf' || (await file.slice(0,5).text())==='%PDF-');
  if (pdf) text=await window.readStatementPdf(await file.arrayBuffer(),progress,signal);
  else if (file) {
    const buffer=await file.arrayBuffer();
    text=new TextDecoder().decode(buffer);
    if (text.includes('\uFFFD')) text=new TextDecoder('windows-1252').decode(buffer);
  }
  text=String(text||'').replace(/\r\n?/g,'\n').replace(/^\uFEFF/,'');
  const {year,guess}=yearHint(text);
  if (/<STMTTRN>/i.test(text)) return readOFX(text);
  if (!pdf && /[;\t,]/.test(text)) {
    const rows=readCSV(text,year);
    if (rows.length) return rows;
  }
  return readText(text,year,guess);
}
const fingerprint=(date,amount,out,desc)=>JSON.stringify([date,Math.round(amount*100),out,normalize(desc)]);
function prepare(input,existing) {
  const counts=new Map(),refs=new Set();
  for (const t of existing) {
    const key=t.importKey||fingerprint(t.date,t.amount,t.type==='expense',t.desc);
    counts.set(key,(counts.get(key)||0)+1);
    if (t.importRef) refs.add(t.importRef);
  }
  const seen=new Set();
  return input.map((r,id)=>{
    const key=fingerprint(r.date,r.amount,r.out,r.desc),ref=r.ref?JSON.stringify([r.date,r.ref]):'';
    const left=counts.get(key)||0;
    const duplicate=refs.has(ref) || (!ref && left>0) || (ref && left>0 && existing.some(t=>!t.importRef && (t.importKey||fingerprint(t.date,t.amount,t.type==='expense',t.desc))===key));
    if (duplicate && left>0) counts.set(key,left-1);
    const repeated=seen.has(ref||key);
    seen.add(ref||key);
    return {...r,id,key,ref,on:!duplicate && !repeated && !r.yearInferred && !!r.desc,duplicate,repeated,cat:category(r.detail,r.out),pay:payment(r.detail,r.out)};
  });
}
let rows=[],reader=null,page=0,filter='all',sort='original',account='Conta corrente',sessionKey;
const pageSize=20;
const options=(items,value)=>items.map(item=>`<option ${item===value?'selected':''}>${esc(item)}</option>`).join('');
function signedIn() {return !!window.CU && !document.querySelector('#auth:not(.out)');}
function open() {
  if (!signedIn()) return;
  reader?.abort();rows=[];filter='all';page=0;sort='original';account='Conta corrente';sessionKey=KEY;
  modal.classList.add('wide','show');
  $('#modalTitle').textContent='Importar extrato';
  body.innerHTML=`<button type="button" class="imp-drop bank-drop" id="iDrop"><b>Escolher arquivo</b>PDF, OFX, QFX, CSV ou TXT</button>
    <input id="iFile" type="file" accept=".ofx,.qfx,.csv,.txt,.pdf,application/pdf,text/csv" hidden>
    <label class="imp-or" for="iTxt">Ou cole os lançamentos do extrato</label>
    <textarea class="imp-ta" id="iTxt" placeholder="05/11/2026  Mercado Central  −45,90"></textarea>
    <p class="imp-note" id="iMsg" role="status"></p>
    <p class="imp-note">A leitura, inclusive o reconhecimento de texto em PDFs digitalizados, acontece neste aparelho. Ao confirmar, os lançamentos selecionados são salvos na sua conta.</p>`;
  saveButton.disabled=false;saveButton.textContent='Ler extrato';
  const file=$('#iFile');
  $('#iDrop').onclick=()=>file.click();
  file.onchange=()=>file.files[0] && run(file.files[0],'');
  saveButton.onclick=()=>run(file.files[0],$('#iTxt').value);
}
async function run(file,paste) {
  if (!signedIn() || KEY!==sessionKey) return;
  const msg=$('#iMsg');
  if (!file && !paste.trim()) {msg.textContent='Selecione um arquivo ou cole os lançamentos.';return;}
  reader?.abort();
  const operation=new AbortController();
  reader=operation;
  const active=()=>reader===operation && !operation.signal.aborted && modal.classList.contains('show') && msg.isConnected && signedIn() && sessionKey===KEY;
  const progress=text=>{if (active()) msg.textContent=text;};
  saveButton.disabled=true;progress('Lendo o extrato…');
  try {
    const found=await parse(file,paste,progress,operation.signal);
    if (!active()) return;
    if (!found.length) {progress('Nenhum lançamento reconhecido. Confira se o extrato inclui datas, históricos e valores ou tente a versão OFX ou CSV do banco.');return;}
    rows=prepare(found,db.transactions);
    review();
  } catch(error) {progress(error.message||'Não foi possível ler o arquivo.');}
  finally {if (active()) saveButton.disabled=false;if(reader===operation) reader=null;}
}
function visibleRows() {
  const list=rows.filter(r=>filter==='all' || (filter==='income' && !r.out) || (filter==='expense' && r.out) || (filter==='duplicate' && (r.duplicate||r.repeated)));
  if (sort==='date') list.sort((a,b)=>b.date.localeCompare(a.date)||a.id-b.id);
  if (sort==='desc') list.sort((a,b)=>a.desc.localeCompare(b.desc,'pt-BR'));
  if (sort==='amount') list.sort((a,b)=>b.amount-a.amount);
  return list;
}
function rowHTML(r) {
  return `<article class="bank-item" data-row="${r.id}">
    <div class="bank-line"><label><input data-p="on" type="checkbox" ${r.on?'checked':''}> <strong data-label>${esc(r.desc||'Estabelecimento não informado')}</strong></label>
    <b data-money class="${r.out?'negative':'positive'}">${r.out?'−':'+'} ${brl(r.amount)}</b></div>
    <small data-meta>${r.date.split('-').reverse().join('/')} · ${esc(r.cat)} · ${r.out?'Despesa':'Receita'}</small>
    ${r.duplicate||r.repeated?`<p class="bank-warning">${r.duplicate?'Possível duplicado na conta':'Lançamento repetido no arquivo'}</p>`:''}
    ${r.yearInferred?'<p class="bank-warning">Confira o ano sugerido para esta data.</p>':''}
    <details><summary>Conferir e editar</summary><div class="bank-fields">
    <label class="bank-name">Estabelecimento ou favorecido<input data-p="desc" value="${esc(r.desc)}"></label>
    <label>Data<input data-p="date" type="date" value="${r.date}"></label>
    <label>Valor (R$)<input data-p="amount" type="number" min="0.01" step="0.01" inputmode="decimal" value="${r.amount||''}"></label>
    <label>Tipo<select data-p="out"><option value="expense" ${r.out?'selected':''}>Despesa</option><option value="income" ${r.out?'':'selected'}>Receita</option></select></label>
    <label>Categoria<select data-p="cat">${options(r.out?catsOut:catsIn,r.cat)}</select></label>
    <label>Meio de pagamento<select data-p="pay">${options(['Pix','Débito','Crédito','Transferência','Boleto','Dinheiro','Outro'],r.pay)}</select></label>
    </div>${r.detail?`<p class="imp-note">Histórico do banco · ${esc(r.detail)}</p>`:''}</details></article>`;
}
function totals() {
  const selected=rows.filter(r=>r.on),sum=out=>selected.reduce((s,r)=>s+(r.out===out?Math.round(r.amount*100):0),0)/100;
  $('#iTotals').textContent=`${selected.length} selecionado(s) · Entradas ${brl(sum(false))} · Saídas ${brl(sum(true))}`;
  saveButton.textContent=selected.length?`Importar ${selected.length} lançamento${selected.length===1?'':'s'}`:'Selecione lançamentos';
  saveButton.disabled=!selected.length || selected.some(r=>!clean(r.desc) || !dateOf(r.date) || !r.amount || !(r.amount>0));
  $('#iInvalid').textContent=saveButton.disabled && selected.length?'Confira o nome, a data e o valor dos lançamentos selecionados.':'';
}
function review() {
  const list=visibleRows(),pages=Math.max(1,Math.ceil(list.length/pageSize));page=Math.max(0,Math.min(page,pages-1));
  $('#modalTitle').textContent='Conferir lançamentos';
  body.innerHTML=`<p class="imp-note">${rows.length} lançamento(s) reconhecido(s). Confira os nomes e valores antes de importar.</p>
  <div class="bank-fields bank-toolbar"><label>Mostrar<select id="iFilter"><option value="all">Todos</option><option value="expense">Despesas</option><option value="income">Receitas</option><option value="duplicate">Possíveis duplicados</option></select></label>
  <label>Ordenar por<select id="iSort"><option value="original">Ordem do extrato</option><option value="date">Mais recentes</option><option value="desc">Nome</option><option value="amount">Maior valor</option></select></label>
  <label>Conta de destino<select id="iAccount">${options(['Conta corrente','Carteira','Poupança','Cartão de crédito'],account)}</select></label></div>
  <div class="imp-chips"><button id="iAll">Marcar novos do filtro</button><button id="iNone">Desmarcar filtro</button></div>
  <p id="iTotals" role="status" class="imp-note"></p><p id="iInvalid" role="status" class="bank-warning"></p>
  <div id="iList">${list.slice(page*pageSize,(page+1)*pageSize).map(rowHTML).join('')||'<p class="imp-note">Nenhum lançamento neste filtro.</p>'}</div>
  ${pages>1?`<div class="imp-chips"><button id="iPrev" ${!page?'disabled':''}>Anterior</button><span>Página ${page+1} de ${pages}</span><button id="iNext" ${page+1===pages?'disabled':''}>Próxima</button></div>`:''}`;
  const choose=(id,value,cb)=>{const el=$(id);el.value=value;el.onchange=()=>cb(el.value);};
  choose('#iFilter',filter,v=>{filter=v;page=0;review();});choose('#iSort',sort,v=>{sort=v;page=0;review();});choose('#iAccount',account,v=>{account=v;});
  $('#iAll').onclick=()=>{list.forEach(r=>{if (!r.duplicate && !r.repeated && clean(r.desc)) r.on=true;});review();};
  $('#iNone').onclick=()=>{list.forEach(r=>r.on=false);review();};
  for (const [selector,delta] of [['#iPrev',-1],['#iNext',1]]) if ($(selector)) $(selector).onclick=()=>{page+=delta;review();body.scrollTop=0;};
  $('#iList').oninput=e=>{
    const k=e.target.dataset.p;if (!k) return;
    const el=e.target.closest('[data-row]'),r=rows[+el.dataset.row],v=e.target.value;
    if (k==='out') {r.out=v==='expense';r.cat=category(r.detail,r.out);el.querySelector('[data-p=cat]').innerHTML=options(r.out?catsOut:catsIn,r.cat);}
    else if (k==='on') r.on=e.target.checked;
    else if (k==='amount') r.amount=Number(v)>0 ? amountOf(v)?.value||0 : 0;
    else r[k]=v;
    el.querySelector('[data-label]').textContent=r.desc||'Estabelecimento não informado';
    const money=el.querySelector('[data-money]');money.className=r.out?'negative':'positive';money.textContent=(r.out?'−':'+')+' '+brl(r.amount);
    el.querySelector('[data-meta]').textContent=[r.date.split('-').reverse().join('/'),r.cat,r.out?'Despesa':'Receita'].join(' · ');
    totals();
  };
  totals();saveButton.onclick=commit;
}
function commit() {
  if (saveButton.disabled || !signedIn() || sessionKey!==KEY) return;
  const selected=rows.filter(r=>r.on);
  if (!selected.length) return;
  saveButton.disabled=true;
  let id=db.transactions.reduce((max,t)=>Number.isSafeInteger(t.id)?Math.max(max,t.id):max,Date.now());
  const batch=selected.map(r=>({id:++id,desc:clean(r.desc),amount:r.amount,type:r.out?'expense':'income',date:r.date,cat:r.cat,pay:r.pay,acct:account,status:'paid',tags:'extrato',note:r.detail===r.desc?'':r.detail,importKey:r.key,importRef:r.ref}));
  const previous=db.transactions;
  db.transactions=batch.concat(previous);
  try {save();}
  catch(error) {db.transactions=previous;saveButton.disabled=false;$('#iInvalid').textContent='Não foi possível salvar. Confira o espaço disponível neste navegador e tente novamente.';return;}
  closeModal();go('transactions');(window.toast||alert)(batch.length+' lançamento(s) importado(s).');
}
window.openImport=open;
new MutationObserver(()=>{
  if (!modal.classList.contains('show') && modal.classList.contains('wide')) {
    reader?.abort();reader=null;rows=[];body.replaceChildren();modal.classList.remove('wide');saveButton.disabled=false;saveButton.textContent='Salvar';
  }
}).observe(modal,{attributes:true,attributeFilter:['class']});
function button(parent,cls) {
  if (!parent) return;
  const el=document.createElement('button');el.className=cls;el.textContent='Importar extrato';el.onclick=open;parent.append(' ',el);return el;
}
button($('#transactions .toolbar>div'),'btn');button($('#dashboard .heroactions'),'btn dark');
const old=$('#settings input[onchange*="impFile"]')?.closest('label');
if(old) {const el=button(old.parentElement,'btn');old.replaceWith(el);}
const more=button($('#more .sh'),'');if(more) more.onclick=()=>{$('#more').classList.remove('show');open();};
addEventListener('dragover',e=>{if (signedIn() && Array.from(e.dataTransfer?.types||[]).includes('Files')) e.preventDefault();});
addEventListener('drop',e=>{
  const f=e.dataTransfer?.files[0];
  if (!f || !signedIn() || !/\.(?:ofx|qfx|csv|txt|pdf)$/i.test(f.name)) return;
  e.preventDefault();open();run(f,'');
});
})();

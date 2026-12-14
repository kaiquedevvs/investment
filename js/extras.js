/* ===== INVESTMENT — EXTRAS: categorias, fatura do cartão, paginação, mercado, privacidade/termos, segurança, app ===== */
(()=>{
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],LS=localStorage;
const h=(t,a,x)=>{let e=document.createElement(t);Object.assign(e,a||{});if(x!=null)e.innerHTML=x;return e};
const say=m=>{try{window.toast(m)}catch(e){console.log(m)}};
const CL=()=>window.invCloud||null;
const sess=()=>CL()?.session()||null;
const pad=n=>String(n).padStart(2,'0');
const dmy=iso=>iso.split('-').reverse().join('/');

/* ---------- janela de formulário reutilizando o modal do app ---------- */
function form(title,fields,cb,note){
  modalTitle.textContent=title;
  modalBody.innerHTML=(note?`<p class="sub" style="margin:0 0 14px">${note}</p>`:'')+(fields.length?'<div class="formgrid">'+fields.map(f=>`<div class="field"${f.full?' style="grid-column:1/-1"':''}><label for="xf_${f.id}">${f.label}</label>${f.type==='select'?`<select id="xf_${f.id}">${f.options.map(o=>`<option value="${esc(o[0])}"${String(o[0])===String(f.value)?' selected':''}>${esc(o[1])}</option>`).join('')}</select>`:`<input id="xf_${f.id}" type="${f.type||'text'}" value="${esc(f.value??'')}" ${f.attrs||''}>`}</div>`).join('')+'</div>':'');
  modalSave.onclick=()=>{const v={};fields.forEach(f=>v[f.id]=document.getElementById('xf_'+f.id).value);if(cb(v)!==false)closeModal()};
  modal.classList.add('show');setTimeout(()=>{const i=$('#modalBody input,#modalBody select');i&&i.focus()},60);
}

/* =====================================================================
   1) PRIVACIDADE E TERMOS
   ===================================================================== */
const CONTATO=' Fale com a equipe pelo <a href="./contato/">formulário de contato</a>.';
const LEGAL={
privacy:{t:'Política de Privacidade',h:`
<p class="lg-date">Última atualização: 30 de novembro de 2026</p>
<p>O <b>INVESTMENT</b> é um aplicativo de controle financeiro pessoal. Esta política explica quais dados tratamos, para quê, com quem compartilhamos e quais são os seus direitos, conforme a Lei Geral de Proteção de Dados (LGPD, Lei 13.709/2018).</p>
<h4>1. Quem é o responsável</h4>
<p>O responsável pelo tratamento é o titular do site INVESTMENT.${CONTATO}</p>
<h4>2. Quais dados tratamos</h4>
<ul><li><b>Conta:</b> nome, e-mail e senha. A senha é guardada de forma criptografada (hash) pelo serviço de login e nunca fica legível para nós. Se você entrar com o Google, recebemos seu nome e e-mail.</li>
<li><b>Dados que você digita:</b> lançamentos, orçamentos, metas, investimentos, salário, categorias, dados do cartão (dias de fechamento/vencimento e limite) e preferências.</li>
<li><b>Dados técnicos:</b> endereço IP e navegador, que aparecem nos registros dos servidores de hospedagem e de banco de dados.</li></ul>
<h4>3. Para que usamos</h4>
<p>Para entrar na conta, salvar e sincronizar seus dados entre aparelhos, enviar e-mail de recuperação de senha, responder ao assistente, mostrar indicadores de mercado e manter o serviço seguro. As bases legais são a execução do contrato (Termos de Uso), o seu consentimento (assistente com IA e login com Google) e o legítimo interesse em segurança.</p>
<h4>4. Onde os dados ficam</h4>
<p>No armazenamento do seu navegador e, nas contas na nuvem, no banco de dados do <b>Supabase</b>, com regras que permitem que cada conta acesse apenas os próprios registros. Os servidores podem estar fora do Brasil (transferência internacional, LGPD art. 33).</p>
<h4>5. Assistente com IA</h4>
<p>O assistente começa em modo local. Se você marcar a opção de usar a <b>Anthropic</b>, enviaremos sua pergunta e, conforme o assunto, totais do período, valores por categoria ou somas de metas, investimentos e pendências. O resumo exclui nomes de estabelecimentos e descrições individuais. Desmarque a opção para voltar ao modo local.</p><p>O leitor de extratos processa o arquivo no aparelho. Os lançamentos que você confirma são salvos na conta. Ao usar o formulário de contato, a equipe recebe seu e-mail e a mensagem para que a equipe possa responder.</p>
<h4>6. Cotações e indicadores</h4>
<p>Ao abrir <b>Investimentos</b>, o site consulta fontes públicas (Banco Central do Brasil, AwesomeAPI e brapi). São enviados apenas os códigos da sua lista de acompanhamento, sem identificar você.</p>
<h4>7. Com quem compartilhamos</h4>
<p>Apenas com prestadores necessários ao funcionamento: <b>Supabase</b> (login e banco de dados), <b>GitHub Pages</b> (hospedagem da interface), <b>Stripe</b> (e-mail, identificação da assinatura e pagamento), <b>Anthropic</b> (assistente com IA) e <b>Google</b> (login com Google e fontes de letra). Não vendemos seus dados.</p>
<h4>8. Seus direitos</h4>
<p>Você pode confirmar o tratamento, acessar, corrigir, exportar (Configurações → <i>Baixar backup</i> ou <i>Exportar CSV</i>), pedir a eliminação (Configurações → <i>Excluir minha conta</i>), revogar consentimentos e reclamar à Autoridade Nacional de Proteção de Dados (ANPD).</p>
<h4>9. Segurança</h4>
<p>Usamos conexão HTTPS, senha criptografada e, se você ativar, verificação em duas etapas. Evite usar computadores compartilhados e saia da conta ao terminar. Nenhum sistema é 100% invulnerável.</p>
<h4>10. Por quanto tempo guardamos</h4>
<p>Enquanto a sua conta existir. Ao excluí-la, os dados são apagados do banco; cópias de segurança do provedor podem permanecer por um curto período.</p>
<h4>11. Menores de idade</h4>
<p>O INVESTMENT não é destinado a menores de 18 anos sem acompanhamento de um responsável.</p>
<h4>12. Mudanças</h4>
<p>Podemos atualizar esta política. A data da última atualização fica no topo.</p>`},
terms:{t:'Termos de Uso',h:`<p>Teste de 14 dias sem cartão a partir do primeiro acesso verificado. A assinatura opcional começa na contratação e se renova automaticamente por R$ 9,90 ao mês ou R$ 89,90 ao ano. Em Minha assinatura, abra o portal para cancelar a renovação. Após o vencimento, você pode baixar seus registros. Para suporte ou exclusão de conta, use a página de contato.</p>
<p class="lg-date">Última atualização: 15 de novembro de 2026</p>
<p>Ao criar uma conta ou usar o <b>INVESTMENT</b>, você concorda com estes termos.</p>
<h4>1. O que é o serviço</h4>
<p>Uma ferramenta de organização financeira pessoal: lançamentos, orçamento, metas, investimentos informados por você, simuladores e assistente. É uma ferramenta de apoio e <b>não é consultoria financeira, jurídica, contábil ou recomendação de investimento</b>. Decisões financeiras são sempre suas.</p>
<h4>2. Sua conta</h4>
<p>Você é responsável por manter a senha em segredo e pela veracidade dos dados que registra. Avise-nos se suspeitar de uso indevido da sua conta. Ative a verificação em duas etapas para mais proteção.</p>
<h4>3. Uso adequado</h4>
<p>Não use o serviço para fins ilegais, para tentar acessar dados de outras pessoas, para sobrecarregar ou interferir no sistema, nem para copiar o serviço de forma automatizada.</p>
<h4>4. Assistente com IA e cotações</h4>
<p>Respostas de IA podem conter erros e devem ser conferidas. Indicadores e cotações vêm de fontes públicas, podem ter atraso ou ficar indisponíveis e não garantem preço de negociação.</p>
<h4>5. Disponibilidade e limites</h4>
<p>O serviço é oferecido “como está”. Podemos ter falhas, manutenções ou mudanças. Faça backups periódicos (Configurações → <i>Baixar backup</i>). Na medida permitida por lei, não respondemos por perdas decorrentes de falhas, indisponibilidade ou do uso das informações.</p>
<h4>6. Encerramento</h4>
<p>Antes de excluir a conta em Configurações, encerre a assinatura. Se o acesso já venceu, solicite a exclusão pelo formulário de contato. Podemos suspender contas que violem estes termos.</p>
<h4>7. Privacidade</h4>
<p>O tratamento de dados está descrito na Política de Privacidade.</p>
<h4>8. Lei aplicável</h4>
<p>Estes termos seguem as leis do Brasil, incluindo o Código de Defesa do Consumidor quando aplicável.</p>`}};
const ov=h('div',{id:'legal'},`<div class="lg-box" role="dialog" aria-modal="true" aria-labelledby="lgT"><div class="lg-head"><h3 id="lgT"></h3><button type="button" class="close" id="lgX" aria-label="Fechar">✕</button></div><div class="lg-body" id="lgB" tabindex="0"></div><div class="lg-foot"><button type="button" class="btn" data-legal="privacy">Política de Privacidade</button><button type="button" class="btn" data-legal="terms">Termos de Uso</button></div></div>`);
document.body.append(ov);
let lgFrom=null;
window.openLegal=k=>{const d=LEGAL[k];if(!d)return;if(!ov.classList.contains('show'))lgFrom=document.activeElement;$('#lgT').textContent=d.t;$('#lgB').innerHTML=d.h;$('#lgB').scrollTop=0;ov.classList.add('show');requestAnimationFrame(()=>$('#lgX').focus())};
const closeLegal=()=>{ov.classList.remove('show');requestAnimationFrame(()=>lgFrom?.focus())};
$('#lgX').onclick=closeLegal;ov.addEventListener('mousedown',e=>{if(e.target===ov)closeLegal()});
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-legal]');if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();openLegal(a.dataset.legal)}});
window.addEventListener('keydown',e=>{if(!ov.classList.contains('show'))return;if(e.key==='Escape')closeLegal();else if(e.key==='Tab'){const f=$('#legal button,#legal [href],#lgB');if(!f.length)return;const i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}e.stopImmediatePropagation()},true);

/* ---------- tela de login: aceite dos termos + senha forte no cadastro ---------- */
(()=>{const f=$('#aform');if(!f)return;
 const l=h('label',{className:'rem up',id:'aTermsL'},'<input type="checkbox" id="aTerms"> <span>Li e aceito os <a href="./termos/" data-legal="terms">Termos de Uso</a> e a <a href="./privacidade/" data-legal="privacy">Política de Privacidade</a>.</span>');
 $('#aMsg').before(l);
 const n=$('.anote');if(n)n.innerHTML='Seus dados ficam na sua conta online (protegida por login) e neste aparelho, para você acessar de qualquer lugar. Veja a <a href="./privacidade/" data-legal="privacy">Política de Privacidade</a>.';
 document.addEventListener('submit',e=>{
  if(e.target.id!=='aform'||!f.classList.contains('reg'))return;
  const p=$('#aP').value;let m='';
  if(!(p.length>=8&&/[A-Za-z]/.test(p)&&/\d/.test(p)))m='Crie uma senha com ao menos 8 caracteres, com letras e números.';
  else if(!$('#aTerms').checked)m='Para criar a conta, aceite os Termos de Uso e a Política de Privacidade.';
  if(m){e.preventDefault();e.stopPropagation();const a=$('#aMsg');a.textContent=m;a.className='';f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake')}
 },true);
})();

/* =====================================================================
   2) CATEGORIAS PERSONALIZADAS
   ===================================================================== */
const BASE={in:[...catsIn],out:[...catsOut]};
const OKNAME=/^[\p{L}\p{N} .\-\/&+]{1,24}$/u;
let catSig='';
function applyCats(){
  const c=db.cats||{in:[],out:[]};
  ['in','out'].forEach(k=>{
    const arr=k==='in'?catsIn:catsOut,b=BASE[k],last=b[b.length-1];
    const cu=(c[k]||[]).filter(x=>typeof x==='string'&&OKNAME.test(x)&&!b.includes(x));
    const want=[...b.slice(0,-1),...cu,last];
    arr.length=0;arr.push(...want);
  });
  const sig=catsIn.join('|')+'#'+catsOut.join('|');
  if(sig!==catSig){catSig=sig;const fc=$('#fCat');if(fc){const v=fc.value;fc.innerHTML='';fc.dataset.keep=v}}
}
function catUse(name){return db.transactions.filter(x=>x.cat===name).length+db.budgets.filter(x=>x.cat===name).length}
function drawCatList(){
  const box=$('#ncList');if(!box)return;const c=db.cats||{in:[],out:[]};
  const chip=(k,n)=>`<span class="chip">${esc(n)}<button type="button" data-cat="${k}" data-n="${esc(n)}" aria-label="Remover categoria ${esc(n)}">✕</button></span>`;
  box.innerHTML=`<div class="chiprow"><b class="small">Despesas</b>${(c.out||[]).map(n=>chip('out',n)).join('')||'<span class="small muted">nenhuma criada</span>'}</div><div class="chiprow"><b class="small">Receitas</b>${(c.in||[]).map(n=>chip('in',n)).join('')||'<span class="small muted">nenhuma criada</span>'}</div>`;
}
function buildCatsCard(){
  const c=h('div',{className:'card',id:'catsCard',style:'margin-top:16px'},`<div class="sectiontitle"><h3>Categorias personalizadas</h3><span>Crie as suas, além das padrão</span></div>
  <div class="formgrid"><div class="field"><label for="ncName">Nome da categoria</label><input id="ncName" maxlength="24" placeholder="Ex.: Pets, Academia, Presentes" autocomplete="off"></div><div class="field"><label for="ncKind">Tipo</label><select id="ncKind"><option value="out">Despesa</option><option value="in">Receita</option></select></div></div>
  <div style="margin-top:12px"><button type="button" class="btn primary" id="ncAdd">Adicionar categoria</button></div><div id="ncList" style="margin-top:14px"></div>`);
  $('#settings').append(c);
  $('#ncAdd').onclick=()=>{
    const name=$('#ncName').value.trim().replace(/\s+/g,' '),k=$('#ncKind').value;
    if(!name)return say('Digite o nome da categoria.');
    if(!OKNAME.test(name))return say('Use só letras, números, espaço e . - / & + (até 24 caracteres).');
    if([...catsIn,...catsOut].some(x=>x.toLowerCase()===name.toLowerCase()))return say('Essa categoria já existe.');
    db.cats=db.cats||{in:[],out:[]};db.cats[k]=db.cats[k]||[];db.cats[k].push(name);
    $('#ncName').value='';save();say('Categoria criada ✓');
  };
  $('#ncName').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#ncAdd').click()}});
  $('#ncList').addEventListener('click',e=>{
    const b=e.target.closest('button[data-cat]');if(!b)return;const k=b.dataset.cat,n=b.dataset.n,u=catUse(n);
    if(!confirm(u?`A categoria "${n}" está em ${u} registro(s). Eles continuam com esse nome, mas ela some das listas. Remover?`:`Remover a categoria "${n}"?`))return;
    db.cats[k]=(db.cats[k]||[]).filter(x=>x!==n);save();
  });
}

/* =====================================================================
   3) FATURA DO CARTÃO (fechamento e vencimento)
   ===================================================================== */
const dim=(y,m)=>new Date(y,m,0).getDate();
const addM=(y,m,n)=>{const t=m-1+n;return[y+Math.floor(t/12),((t%12)+12)%12+1]};
const kOf=(y,m)=>y+'-'+pad(m);
const invKey=invoiceMonth;
function closeDate(key,close){const[y,m]=key.split('-').map(Number);return y+'-'+pad(m)+'-'+pad(Math.min(close,dim(y,m)))}
function dueDate(key,close,due){let[y,m]=key.split('-').map(Number);if(due<=close)[y,m]=addM(y,m,1);return y+'-'+pad(m)+'-'+pad(Math.min(due,dim(y,m)))}
const mshort=key=>{const[y,m]=key.split('-').map(Number);return new Date(y,m-1,15).toLocaleDateString('pt-BR',{month:'short',year:'numeric'}).replace('.','')};
window.cardConfig=()=>form('Configurar cartão de crédito',[
  {id:'c',label:'Dia de fechamento da fatura (1–31)',type:'number',value:db.cardClose||'',attrs:'min="1" max="31" step="1"'},
  {id:'d',label:'Dia de vencimento (1–31)',type:'number',value:db.cardDue||'',attrs:'min="1" max="31" step="1"'},
  {id:'l',label:'Limite do cartão (R$)',type:'number',value:db.cardLimit||'',attrs:'min="0" step="0.01"',full:true}
],v=>{const c=+v.c,d=+v.d,l=+v.l||0;
  if(!Number.isInteger(c)||c<1||c>31||!Number.isInteger(d)||d<1||d>31){say('Informe dias entre 1 e 31.');return false}
  db.cardClose=c;db.cardDue=d;db.cardLimit=l;save();say('Cartão configurado ✓')},
  'Compras no cartão são os lançamentos com conta “Cartão de crédito” ou pagamento “Crédito”. A compra feita a partir do dia do fechamento entra na fatura seguinte.');
function renderInvoice(){
  const tw=$('#transactions .tablewrap');if(!tw)return;
  let box=$('#cardInv');if(!box){box=h('div',{className:'card',id:'cardInv',style:'margin:0 0 16px'});tw.before(box)}
  const close=+db.cardClose||0,due=+db.cardDue||0;
  const head=`<div class="sectiontitle"><h3>Cartão de crédito · faturas</h3><span>${close&&due?`Fecha dia ${close} · vence dia ${due}`:'Configure para ver suas faturas'}</span></div>`;
  if(!close||!due){box.innerHTML=head+`<div class="empty">Informe o dia de fechamento e de vencimento do seu cartão para acompanhar a fatura aberta, a fechada e as próximas.</div><div style="margin-top:12px"><button type="button" class="btn primary" onclick="cardConfig()">Configurar cartão</button></div>`;return}
  const by={};db.transactions.filter(x=>x.type==='expense'&&x.date&&(x.acct==='Cartão de crédito'||x.pay==='Crédito')).forEach(x=>{const k=invKey(x.date,close);(by[k]=by[k]||{t:0,l:[]});by[k].t+=x.amount;by[k].l.push(x)});
  const today=todayISO(),ok=invKey(today,close),[py,pm]=addM(...ok.split('-').map(Number),-1),pk=kOf(py,pm);
  const open=by[ok]||{t:0,l:[]},prev=by[pk]||{t:0,l:[]},pdue=dueDate(pk,close,due),late=pdue<today;
  const next=Object.keys(by).filter(k=>k>ok).sort().slice(0,4);
  const lim=+db.cardLimit||0,used=open.t+(late?0:prev.t),pct=lim?Math.min(100,used/lim*100):0;
  const items=open.l.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8);
  box.innerHTML=head+`<div class="inv-grid">
   <div class="inv-box"><div class="stathead">Fatura aberta</div><div class="value">${brl(open.t)}</div><div class="small muted">Fecha em ${dmy(closeDate(ok,close))} · vence em ${dmy(dueDate(ok,close,due))}</div></div>
   <div class="inv-box"><div class="stathead">Fatura fechada</div><div class="value ${prev.t&&!late?'negative':''}">${brl(prev.t)}</div><div class="small muted">${prev.t?(late?'Venceu em ':'Vence em ')+dmy(pdue):'Sem fatura pendente'}</div></div>
   <div class="inv-box"><div class="stathead">Limite comprometido</div><div class="value">${lim?Math.round(pct)+'%':'—'}</div><div class="small muted">${lim?brl(used)+' de '+brl(lim)+' · livre '+brl(Math.max(0,lim-used)):'Defina o limite em “Configurar cartão”'}</div></div></div>
   ${lim?`<div class="progress" style="margin:12px 0 4px"><span style="width:${pct}%;background:${pct>80?'#d45e65':''}"></span></div>`:''}
   ${next.length?`<div class="small muted" style="margin-top:10px"><b>Próximas faturas:</b> ${next.map(k=>`${mshort(k)} <b>${brl(by[k].t)}</b>`).join(' · ')}</div>`:''}
   ${items.length?`<details class="inv-det"><summary>Compras da fatura aberta (${open.l.length})</summary>${items.map(x=>`<div class="pend"><div><div class="itemname">${esc(x.desc)}</div><div class="itemmeta">${dmy(x.date)} · ${esc(x.cat)}</div></div><span class="amount negative">${brl(x.amount)}</span></div>`).join('')}${open.l.length>items.length?`<div class="small muted" style="padding-top:8px">…e mais ${open.l.length-items.length}. Use a busca abaixo para ver todas.</div>`:''}</details>`:''}
   <div style="margin-top:12px"><button type="button" class="btn" onclick="cardConfig()">Configurar cartão</button></div>`;
}

/* =====================================================================
   4) PAGINAÇÃO DA LISTA DE LANÇAMENTOS
   ===================================================================== */
let txPage=1,txSig='';const PS=25;
function paginate(){
  const rows=$$('#txRows tr').filter(tr=>!tr.querySelector('td.empty'));
  const sig=[$('#searchTx').value,$('#fTipo').value,$('#fCat').value,$('#fMes').value].join('|');
  if(sig!==txSig){txSig=sig;txPage=1}
  const n=rows.length,pages=Math.max(1,Math.ceil(n/PS));if(txPage>pages)txPage=pages;
  rows.forEach((tr,i)=>{tr.style.display=(i>=(txPage-1)*PS&&i<txPage*PS)?'':'none'});
  let pg=$('#txPager');if(!pg){pg=h('div',{id:'txPager',className:'pager'});$('#transactions .tablewrap').append(pg);
    pg.addEventListener('click',e=>{const b=e.target.closest('button[data-go]');if(!b)return;txPage=+b.dataset.go;paginate();$('#transactions .tablewrap').scrollIntoView({block:'start',behavior:'smooth'})})}
  pg.style.display=n>PS?'':'none';
  if(n>PS)pg.innerHTML=`<span class="small muted">Mostrando ${(txPage-1)*PS+1}–${Math.min(n,txPage*PS)} de ${n}</span><span><button type="button" class="btn" data-go="${txPage-1}" ${txPage<=1?'disabled':''}>◀ Anterior</button> <b class="small">Página ${txPage} de ${pages}</b> <button type="button" class="btn" data-go="${txPage+1}" ${txPage>=pages?'disabled':''}>Próxima ▶</button></span>`;
}
const _rt=window.renderTransactions;
window.renderTransactions=()=>{_rt();const fc=$('#fCat');if(fc&&fc.dataset.keep!==undefined){const v=fc.dataset.keep;delete fc.dataset.keep;if([...fc.options].some(o=>o.value===v))fc.value=v}paginate()};

/* =====================================================================
   5) MERCADO: Selic, CDI, IPCA, câmbio, bitcoin e lista de ações/FIIs
   ===================================================================== */
const MK={data:null,ts:0,busy:false,err:false};
const f2=(n,d=2)=>Number(n).toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
const TK=/^[A-Za-z]{4}\d{1,2}[A-Za-z]?$/;
async function direct(tk){
  const J=async u=>{const r=await fetch(u);if(!r.ok)throw 0;return r.json()};
  const bcb=n=>J(`https://api.bcb.gov.br/dados/serie/bcdata.sgs.${n}/dados/ultimos/1?formato=json`);
  const cv=r=>{const x=r.value&&r.value[0];if(!x)return null;const[d,m,y]=x.data.split('/');return{v:Number(x.valor),d:`${y}-${m}-${d}`}};
  const [s,c,i,fx]=await Promise.allSettled([bcb(432),bcb(4389),bcb(13522),J('https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL,BTC-BRL')]);
  const o={selic:cv({value:s.value}),cdi:cv({value:c.value}),ipca12:cv({value:i.value}),fx:{},stocks:{},updated:new Date().toISOString()};
  if(fx.value)[['USD','USDBRL'],['EUR','EURBRL'],['BTC','BTCBRL']].forEach(([k,q])=>{const x=fx.value[q];if(x)o.fx[k]={bid:Number(x.bid),pct:Number(x.pctChange)}});
  if(!o.selic&&!o.cdi&&!o.ipca12&&!Object.keys(o.fx).length)throw 0;return o;
}
async function getMarket(force){
  if(MK.busy)return;if(!force&&MK.data&&Date.now()-MK.ts<300000)return;
  MK.busy=true;drawMarket();
  const tk=(db.watch||[]).join(',');
  try{const r=await fetch(window.invApi()+'/api/market'+(tk?'?t='+encodeURIComponent(tk):''),{cache:'no-store',headers:{authorization:'Bearer '+await CL().token()}});if(!r.ok)throw 0;MK.data=await r.json();MK.err=false}
  catch(e){try{MK.data=await direct(tk);MK.err=false}catch(e2){MK.err=true}}
  MK.ts=Date.now();MK.busy=false;drawMarket();
}
function drawMarket(){
  const b=$('#mkBody');if(!b)return;const d=MK.data;
  if(MK.busy&&!d){b.innerHTML='<div class="empty">Buscando cotações…</div>';return}
  if(MK.err&&!d){b.innerHTML='<div class="empty">Não foi possível buscar os indicadores agora. Verifique sua internet e tente de novo.</div>';return}
  if(!d){b.innerHTML='';return}
  const box=(t,v,s,cls)=>`<div class="mk-box"><div class="stathead">${t}</div><div class="value ${cls||''}" style="font-size:22px">${v}</div><div class="small muted">${s||''}</div></div>`;
  const dt=x=>x&&x.d?'ref. '+dmy(x.d):'';
  const ch=p=>p==null||isNaN(p)?'':`<span class="${p>=0?'positive':'negative'}">${p>=0?'▲':'▼'} ${f2(Math.abs(p))}%</span>`;
  const fx=d.fx||{};
  const grid=[box('Selic (meta)',d.selic?f2(d.selic.v)+'% a.a.':'—',dt(d.selic)),box('CDI',d.cdi?f2(d.cdi.v)+'% a.a.':'—',dt(d.cdi)),box('IPCA 12 meses',d.ipca12?f2(d.ipca12.v)+'%':'—',dt(d.ipca12)),
   box('Dólar',fx.USD?'R$ '+f2(fx.USD.bid):'—',ch(fx.USD&&fx.USD.pct)),box('Euro',fx.EUR?'R$ '+f2(fx.EUR.bid):'—',ch(fx.EUR&&fx.EUR.pct)),box('Bitcoin',fx.BTC?'R$ '+f2(fx.BTC.bid,0):'—',ch(fx.BTC&&fx.BTC.pct))].join('');
  const w=db.watch||[],st=d.stocks||{};
  const wl=w.length?w.map(t=>{const q=st[t];return `<div class="pend"><div><div class="itemname">${esc(t)}</div><div class="itemmeta">${q&&q.name?esc(q.name):(q?'':'sem cotação disponível')}</div></div><div style="display:flex;gap:10px;align-items:center"><span class="amount">${q&&q.price!=null?'R$ '+f2(q.price):'—'}</span>${ch(q&&q.pct)}<button type="button" class="btn" data-wdel="${esc(t)}" aria-label="Remover ${esc(t)} da lista">✕</button></div></div>`}).join(''):'<div class="small muted">Adicione códigos como PETR4, VALE3 ou MXRF11 para acompanhar.</div>';
  b.innerHTML=`<div class="mk-grid">${grid}</div><div style="margin-top:16px"><b class="small">Minha lista de acompanhamento</b>${wl}</div>
  <form id="mkForm" class="mk-add"><input id="mkT" placeholder="Código (ex.: PETR4)" maxlength="7" autocomplete="off" aria-label="Código do ativo"><button class="btn">＋ Acompanhar</button></form><script src="../js/config.js"></script><script>const form=document.getElementById("contact");if(window.INV_SERVER){form.action=window.INV_SERVER+"/api/contact"}else{form.innerHTML="<p>Formulário temporariamente indisponível.</p>"}</script>
  <div class="small muted" style="margin-top:10px">Atualizado às ${new Date(MK.ts||Date.now()).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}. Fontes públicas (Banco Central, AwesomeAPI e brapi), podem ter atraso. Informativo, não é recomendação de investimento.</div>`;
  $('#mkForm').onsubmit=e=>{e.preventDefault();const t=$('#mkT').value.trim().toUpperCase();if(!TK.test(t))return say('Código inválido. Exemplos: PETR4, VALE3, MXRF11.');db.watch=db.watch||[];if(db.watch.includes(t))return say('Esse código já está na lista.');if(db.watch.length>=10)return say('Limite de 10 ativos na lista.');db.watch.push(t);save();getMarket(true)};
  $$('#mkBody [data-wdel]').forEach(x=>x.onclick=()=>{db.watch=(db.watch||[]).filter(t=>t!==x.dataset.wdel);save();drawMarket()});
}
function buildMarket(){
  const hero=$('#investments .hero');if(!hero)return;
  const c=h('div',{className:'card',id:'mkCard',style:'margin:0 0 18px'},`<div class="sectiontitle"><h3>Mercado agora</h3><button type="button" class="btn" id="mkRef">↻ Atualizar</button></div><div id="mkBody"></div>`);
  hero.after(c);$('#mkRef').onclick=()=>getMarket(true);
}

/* =====================================================================
   6) CONTA E SEGURANÇA: verificação em duas etapas, privacidade, excluir conta, app
   ===================================================================== */
const cloudUser=()=>!!(CL()&&sess());
function buildSecurity(){
  const c=h('div',{className:'card',id:'secCard',style:'margin-top:16px'},`<div class="sectiontitle"><h3>Conta e segurança</h3></div>
  <div class="secrow"><b>Verificação em duas etapas</b><div id="mfaBox"><p class="sub">Carregando…</p></div></div>
  <div class="secrow"><b>Privacidade</b><p class="sub">Entenda como seus dados são tratados.</p><button type="button" class="btn" data-legal="privacy">Política de Privacidade</button> <button type="button" class="btn" data-legal="terms">Termos de Uso</button></div>
  <div class="secrow" id="instRow"><b>Aplicativo para celular</b><p class="sub">Baixe o INVESTMENT no Android: abre rápido, funciona sem internet e usa a mesma conta do site, sempre sincronizado.</p><button type="button" class="btn primary" id="instBtn">📲 Baixar aplicativo</button></div>
  <div class="secrow danger"><b>Excluir minha conta</b><p class="sub">Apaga sua conta e todos os seus dados, na nuvem e neste aparelho. Não dá para desfazer. Baixe um backup antes, se quiser.</p><button type="button" class="btn" id="delAcc" style="color:#ff8585">Excluir minha conta</button></div>`);
  $('#settings').append(c);
  $('#delAcc').onclick=()=>form('Excluir minha conta',[{id:'c',label:'Digite EXCLUIR para confirmar',full:true,attrs:'autocomplete="off"'}],v=>{if(v.c.trim().toUpperCase()!=='EXCLUIR'){say('Digite EXCLUIR para confirmar.');return false}setTimeout(doDelete,50)},'<b>Atenção:</b> sua conta, seus lançamentos, metas, orçamentos e investimentos serão apagados definitivamente.');
  mfaDraw();
}
function infoModal(title,html,ok){modalTitle.textContent=title;modalBody.innerHTML=`<p class="sub" style="margin:0">${html}</p>`;modalSave.onclick=()=>{closeModal();ok&&ok()};modal.classList.add('show')}
async function doDelete(){
  const t=sess(),uid=window.CU&&window.CU.id;let how='local';
  if(window.CU?.hash==='cloud'&&!t)return say('Entre novamente para excluir a conta online.');
  if(t&&CL()){
    try{
      const tk=await CL().token();
      const r=await fetch(window.invApi()+'/api/delete-account',{method:'POST',headers:{authorization:'Bearer '+tk}});
      if(r.ok)how='full';
      else return say((await r.json()).error.message)
    }catch(e){return say('Não foi possível excluir a conta. Tente novamente.')}
  }
  try{
    Object.keys(LS).forEach(k=>{if(k===KEY||(uid&&k==='investment_v1_'+uid))LS.removeItem(k)});
    const us=JSON.parse(LS.inv_users||'[]').filter(u=>u.id!==uid);LS.inv_users=JSON.stringify(us);
    ['inv_tok','inv_sess','inv_adv'].forEach(k=>LS.removeItem(k));sessionStorage.removeItem('inv_sess');sessionStorage.removeItem('inv_tok');if(uid)LS.removeItem('inv_base_'+uid);
  }catch(e){}
  infoModal('Conta excluída',how==='data'?'Seus dados financeiros foram apagados da nuvem e deste aparelho. O cadastro de login (e-mail) ainda não pôde ser removido automaticamente neste site; ele não guarda mais nenhum dado seu.':'Sua conta e seus dados foram apagados. Obrigado por usar o INVESTMENT.',()=>location.reload());
}
async function mfaDraw(){
  const box=$('#mfaBox');if(!box)return;
  if(!cloudUser()){box.innerHTML='<p class="sub">Disponível para contas online. Entre com e-mail e senha para ativar.</p>';return}
  try{
    const tk=await CL().token(),u=await CL().api('/auth/v1/user',{},tk),f=(u.factors||[]).find(x=>x.factor_type==='totp'&&x.status==='verified');
    if(f){box.innerHTML='<p class="sub">✅ Ativada. Ao entrar, você digita um código do aplicativo autenticador.</p><button type="button" class="btn" id="mfaOff">Desativar</button>';$('#mfaOff').onclick=()=>mfaOff(f.id)}
    else{box.innerHTML='<p class="sub">Além da senha, o login passa a pedir um código de 6 números gerado no celular (Google Authenticator, Authy, Microsoft Authenticator…).</p><button type="button" class="btn primary" id="mfaOn">Ativar verificação em duas etapas</button>';$('#mfaOn').onclick=mfaOn}
  }catch(e){box.innerHTML='<p class="sub">Não foi possível consultar agora. Tente mais tarde.</p>'}
}
const svgUrl=q=>!q?'':q.startsWith('data:')?q:'data:image/svg+xml;utf8,'+encodeURIComponent(q);
async function mfaOn(){
  const box=$('#mfaBox');box.innerHTML='<p class="sub">Preparando…</p>';
  try{
    const tk=await CL().token(),u=await CL().api('/auth/v1/user',{},tk);
    for(const x of (u.factors||[]).filter(x=>x.status!=='verified')){try{await CL().api('/auth/v1/factors/'+x.id,{method:'DELETE'},tk)}catch(e){}}
    const e=await CL().api('/auth/v1/factors',{method:'POST',body:JSON.stringify({factor_type:'totp',friendly_name:'INVESTMENT '+Date.now(),issuer:'INVESTMENT'})},tk);
    box.innerHTML=`<p class="sub">1) Abra seu aplicativo autenticador e escaneie o QR code (ou digite a chave).<br>2) Digite aqui o código de 6 números que ele mostrar.</p><div class="qr"><img alt="QR code para o aplicativo autenticador" src="${svgUrl(e.totp.qr_code)}"></div><p class="small muted">Chave manual: <b style="user-select:all;letter-spacing:1px">${esc(e.totp.secret)}</b></p><form id="mfaF" class="mk-add"><input id="mfaC" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000" aria-label="Código de 6 números"><button class="btn primary">Confirmar</button> <button type="button" class="btn" id="mfaX">Cancelar</button></form>`;
    $('#mfaX').onclick=async()=>{try{await CL().api('/auth/v1/factors/'+e.id,{method:'DELETE'},await CL().token())}catch(x){}mfaDraw()};
    $('#mfaF').onsubmit=async ev=>{ev.preventDefault();const code=$('#mfaC').value.replace(/\s/g,'');if(!/^\d{6}$/.test(code))return say('Digite os 6 números.');
      try{const tk2=await CL().token(),ch=await CL().api('/auth/v1/factors/'+e.id+'/challenge',{method:'POST',body:'{}'},tk2),v=await CL().api('/auth/v1/factors/'+e.id+'/verify',{method:'POST',body:JSON.stringify({challenge_id:ch.id,code})},tk2);CL().setSession(v);say('Verificação em duas etapas ativada ✓');mfaDraw()}
      catch(x){say(/invalid|inv[aá]lid/i.test(x.message)?'Código incorreto. Confira o horário do celular e tente de novo.':'Não foi possível confirmar: '+x.message)}};
    $('#mfaC').focus();
  }catch(e){box.innerHTML='<p class="sub">Não foi possível iniciar agora ('+esc(e.message)+'). Se o problema continuar, a verificação em duas etapas pode estar desativada no Supabase (Authentication → Multi-Factor).</p>';}
}
function mfaOff(id){
  form('Desativar verificação em duas etapas',[{id:'c',label:'Código atual do aplicativo (6 números)',full:true,attrs:'inputmode="numeric" maxlength="6" autocomplete="one-time-code"'}],v=>{
    const code=v.c.replace(/\s/g,'');if(!/^\d{6}$/.test(code)){say('Digite os 6 números.');return false}
    (async()=>{try{const tk=await CL().token(),ch=await CL().api('/auth/v1/factors/'+id+'/challenge',{method:'POST',body:'{}'},tk),s=await CL().api('/auth/v1/factors/'+id+'/verify',{method:'POST',body:JSON.stringify({challenge_id:ch.id,code})},tk);CL().setSession(s);await CL().api('/auth/v1/factors/'+id,{method:'DELETE'},s.access_token);say('Verificação em duas etapas desativada.')}catch(x){say(/invalid|inv[aá]lid/i.test(x.message)?'Código incorreto.':'Não foi possível desativar: '+x.message)}mfaDraw()})();
  },'Por segurança, confirme com um código do seu aplicativo.');
}

/* =====================================================================
   7) APLICATIVO (PWA): instalar e funcionar offline
   ===================================================================== */
if('serviceWorker' in navigator&&(location.protocol==='https:'||/^(localhost|127\.0\.0\.1)$/.test(location.hostname)))window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
let dip=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();dip=e;
  if(!LS.inv_noinst)setTimeout(()=>{if(dip&&!$('#auth')&&window.toast){LS.inv_noinst=1;window.toast('Instale o INVESTMENT no seu aparelho','Instalar',()=>{window.invBaixarApp?window.invBaixarApp():(dip&&dip.prompt())})}},8000)});
window.addEventListener('appinstalled',()=>{dip=null;const r=$('#instRow');if(r)r.hidden=true});

/* =====================================================================
   LIGAÇÃO COM O RESTO DO APP
   ===================================================================== */
const _ra=window.renderAll;
window.renderAll=()=>{try{applyCats()}catch(e){console.error(e)}_ra();try{renderInvoice();drawCatList()}catch(e){console.error(e)}};
const _go=window.go;
window.go=id=>{_go(id);if(id==='investments')getMarket(false)};
buildCatsCard();buildSecurity();buildMarket();
applyCats();window.renderAll();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&$('#investments.active'))getMarket(false)});
})();



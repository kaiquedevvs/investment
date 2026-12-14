/* ===== ACESSIBILIDADE: nomes para botões, rótulos de campos, diálogos, foco e leitor de tela ===== */
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const SYM={'✕':'Remover','✓':'Marcar como pago','＋':'Adicionar','+':'Adicionar','➤':'Enviar','👁':'Mostrar ou ocultar','☰':'Mais opções','⎋':'Sair','☀':'Alternar tema','×':'Remover','↻':'Atualizar'};
const FLD={searchTx:'Buscar movimentação',fTipo:'Filtrar por tipo',fCat:'Filtrar por categoria',fMes:'Filtrar por mês',aiq:'Pergunte algo ao assistente'};
const CH={flowChart:'Gráfico de receitas e despesas dos últimos 6 meses',categoryChart:'Gráfico de despesas por categoria do mês',salChart:'Gráfico da distribuição do salário'};
let n=0;
function label(){
 $$('button,[role=button]').forEach(b=>{if(b.hasAttribute('aria-label')||b.hasAttribute('aria-labelledby'))return;const tx=(b.textContent||'').replace(/[\s\u200b]/g,'');
  if(!tx){if(b.title)b.setAttribute('aria-label',b.title);return}
  if(/^[^\p{L}\p{N}]+$/u.test(tx)){b.setAttribute('aria-label',(b.classList.contains('close')||b.closest('.modalhead,.ah,.lg-head'))&&/[✕×]/.test(tx)?'Fechar':(b.title||SYM[tx]||SYM[tx[0]]||'Botão'))}});
 $$('.nav i,#bnav i,#more i,.ico,.salchip,.ins i').forEach(i=>i.setAttribute('aria-hidden','true'));
 $$('label').forEach(l=>{if(l.htmlFor||l.querySelector('input,select,textarea'))return;const c=l.parentElement&&l.parentElement.querySelector('input,select,textarea');if(!c)return;if(!c.id)c.id='fld-'+(++n);l.htmlFor=c.id});
 $$('input,select,textarea').forEach(c=>{if(c.type==='hidden'||c.type==='checkbox'||c.type==='file'||c.getAttribute('aria-label')||c.getAttribute('aria-labelledby'))return;const has=(c.id&&document.querySelector('label[for="'+c.id+'"]'))||c.closest('label');if(!has){const t=FLD[c.id]||c.placeholder||c.title;if(t)c.setAttribute('aria-label',t)}});
 $$('canvas').forEach(c=>{if(!c.getAttribute('role')){c.setAttribute('role','img');c.setAttribute('aria-label',CH[c.id]||'Gráfico')}});
 $$('.progress').forEach(p=>{const w=parseFloat(p.firstElementChild&&p.firstElementChild.style.width);if(!isNaN(w)){p.setAttribute('role','progressbar');p.setAttribute('aria-valuemin','0');p.setAttribute('aria-valuemax','100');p.setAttribute('aria-valuenow',Math.round(w))}});
 $$('.nav button[data-page]').forEach(b=>b.classList.contains('active')?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
}
const set=(s,a)=>{const e=$(s);e&&Object.entries(a).forEach(([k,v])=>e.setAttribute(k,v))};
set('.nav',{'aria-label':'Menu principal'});set('#modal',{role:'dialog','aria-modal':'true','aria-labelledby':'modalTitle'});
set('#toasts',{role:'status','aria-live':'polite'});set('#amsgs',{'aria-live':'polite'});set('#aMsg',{role:'alert'});set('#aip',{role:'dialog','aria-label':'Assistente'});
set('#bnav',{'aria-label':'Menu'});set('#aib',{'aria-label':'Abrir assistente'});set('#aEye',{'aria-label':'Mostrar ou ocultar a senha'});
/* foco do diálogo (modal): entra no primeiro campo, volta ao botão de origem e prende o Tab */
const md=$('#modal');let from=null;
if(md){new MutationObserver(()=>{if(md.classList.contains('show')){from=document.activeElement}else if(from&&from.focus){try{from.focus()}catch(e){}from=null}}).observe(md,{attributes:true,attributeFilter:['class']});
 document.addEventListener('keydown',e=>{if(e.key!=='Tab'||!md.classList.contains('show')||document.getElementById('legal')&&document.getElementById('legal').classList.contains('show'))return;const f=[...md.querySelectorAll('button,input,select,textarea,a[href]')].filter(x=>!x.disabled&&x.offsetParent!==null);if(!f.length)return;const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&(i===f.length-1)){e.preventDefault();f[0].focus()}})}
/* título da aba acompanha a página */
const _go=window.go;window.go=id=>{_go(id);try{document.title=pagetitle.textContent+' — INVESTMENT'}catch(e){}label()};
let t;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(label,120)}).observe(document.body,{childList:true,subtree:true});label();
})();

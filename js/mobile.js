/* ===== VERSÃO CELULAR: detecção automática ===== */
(()=>{
const $=s=>document.querySelector(s),R=document.documentElement;
const mq=matchMedia('(max-width:820px),(pointer:coarse) and (max-width:1100px)');
const apply=()=>{R.classList.toggle('mob',mq.matches);setTimeout(()=>{try{drawCharts()}catch(e){}},80)};
mq.addEventListener?mq.addEventListener('change',apply):mq.addListener(apply);apply();
const nav=document.createElement('nav');nav.id='bnav';
const icon = path => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
const item = (page, label, path) => '<button type="button" data-p="'+page+'">'+icon(path)+'<span>'+label+'</span></button>';
nav.setAttribute('aria-label','Navegação principal');
nav.innerHTML =
 item('dashboard','Início','M3 10 12 2 21 10V21H15V14H9V21H3Z')+
 item('transactions','Atividades','M3 7H21L16 2M21 17H3L8 22')+
 '<button type="button" class="add" id="bAdd" aria-label="Novo lançamento">'+icon('M12 4V20M4 12H20')+'<span>Novo</span></button>'+
 item('budgets','Limites','M20 7V4L5 6Q3 6 3 9V18Q3 20 5 20H21V9H4M21 13H16V16H21')+
 '<button type="button" id="bMore">'+icon('M3 5H21M3 12H21M3 19H21')+'<span>Mais</span></button>';
const more=document.createElement('div');more.id='more';
const items=[['goals','◎','Metas'],['investments','◈','Investimentos'],['salary','＄','Salário'],['reports','▥','Relatórios'],['tools','✦','Ferramentas'],['settings','⚙','Ajustes']];
more.innerHTML='<div class="sh">'+items.map(([p,i,t])=>`<button data-p="${p}"><i>${i}</i>${t}</button>`).join('')+'<button id="mPv"><i>👁</i>Privacidade</button><button id="mTh"><i>☀</i>Tema</button><button id="mLo"><i>⎋</i>Sair</button></div>';
document.body.append(nav,more);
const vib=()=>navigator.vibrate&&navigator.vibrate(8);
const sync=id=>{nav.querySelectorAll('[data-p]').forEach(b=>b.classList.toggle('on',b.dataset.p===id));$('#bMore').classList.toggle('on',items.some(x=>x[0]===id))};
nav.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{vib();go(b.dataset.p)});
$('#bMore').onclick=()=>{vib();more.classList.add('show')};
more.onclick=e=>{if(e.target===more)more.classList.remove('show')};
more.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{more.classList.remove('show');go(b.dataset.p)});
$('#bAdd').onclick=()=>{vib();openModal('expense')};
$('#mPv').onclick=()=>{more.classList.remove('show');$('#pv').click()};$('#mTh').onclick=()=>{more.classList.remove('show');$('#th').click()};$('#mLo').onclick=()=>$('.sidefoot button').click();
const _g=go;window.go=id=>{_g(id);sync(id);scrollTo(0,0)};sync('dashboard');
const lab=()=>document.querySelectorAll('.table').forEach(t=>{let hs=[...t.querySelectorAll('thead th')].map(x=>x.textContent);t.querySelectorAll('tbody tr').forEach(r=>[...r.cells].forEach((c,i)=>{if(c.dataset.label==null)c.dataset.label=hs[i]||''}))});
const _ra=renderAll;window.renderAll=()=>{_ra();lab()};const _rt=renderTransactions;window.renderTransactions=()=>{_rt();lab()};lab();
})();

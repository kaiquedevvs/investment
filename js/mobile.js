/* ===== VERSÃO CELULAR: detecção automática ===== */
(()=>{
const $=s=>document.querySelector(s),R=document.documentElement;
const mq=matchMedia('(max-width:820px),(pointer:coarse) and (max-width:1100px)');
const apply=()=>{R.classList.toggle('mob',mq.matches);setTimeout(()=>{try{drawCharts()}catch(e){}},80)};
mq.addEventListener?mq.addEventListener('change',apply):mq.addListener(apply);apply();
const nav=document.createElement('nav');nav.id='bnav';
nav.innerHTML='<button data-p="dashboard"><i>⌂</i>Início</button><button data-p="transactions"><i>⇄</i>Lançar</button><button class="add" id="bAdd"><i>＋</i></button><button data-p="budgets"><i>▤</i>Orçamento</button><button id="bMore"><i>☰</i>Mais</button>';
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

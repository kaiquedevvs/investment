/* ===== MOVIMENTO: ao abrir cada página, cartões entram em sequência e os valores sobem até o número final ===== */
(()=>{
const RM=matchMedia('(prefers-reduced-motion: reduce)');
const NUM=/-?\d{1,3}(?:\.\d{3})*,\d{2}/;
function count(root){
 if(!root||RM.matches)return;
 root.querySelectorAll('.value').forEach(el=>{
  if(el.children.length||el.dataset.cu)return;
  const o=el.textContent,m=o.match(NUM);if(!m)return;
  const to=parseFloat(m[0].replace(/\./g,'').replace(',','.'));if(!isFinite(to)||Math.abs(to)<1)return;
  const t0=performance.now(),D=650;let last=null;el.dataset.cu='1';
  const fmt=v=>v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
  const step=now=>{
   if(!el.isConnected||(last!==null&&el.textContent!==last)){delete el.dataset.cu;return}   /* outra parte do app mudou o valor: deixa quieto */
   const k=Math.min(1,(now-t0)/D),e=1-Math.pow(1-k,3);
   if(k>=1){el.textContent=o;delete el.dataset.cu;return}
   last=o.replace(m[0],fmt(to*e));el.textContent=last;requestAnimationFrame(step)};
  requestAnimationFrame(step)})}
const _go=window.go;
window.go=id=>{_go(id);const p=document.getElementById(id);if(!p||RM.matches)return;
 p.classList.remove('enter');void p.offsetWidth;p.classList.add('enter');clearTimeout(p._et);p._et=setTimeout(()=>p.classList.remove('enter'),1500);
 requestAnimationFrame(()=>count(p))};
/* primeira tela depois do login */
const iv=setInterval(()=>{if(window.CU&&!document.getElementById('auth')){clearInterval(iv);setTimeout(()=>{const p=document.querySelector('.page.active');if(p){p.classList.add('enter');setTimeout(()=>p.classList.remove('enter'),1500);count(p)}},300)}},300);
})();

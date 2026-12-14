/* ===== BARRA DE APP (celular): logo animada no topo, como em um aplicativo de verdade ===== */
(()=>{
const bar=document.createElement('div');bar.id='abar';
bar.innerHTML='<img src="assets/logo-v2.webp" alt=""><b>INVESTMENT</b><span>PLANEJE · INVISTA · CONQUISTE</span>';
document.body.prepend(bar);
})();

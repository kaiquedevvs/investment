/* ===== APLICATIVO ANDROID: botão "Baixar aplicativo", passo a passo de instalação e modo app ===== */
(()=>{
const $=s=>document.querySelector(s),UA=navigator.userAgent||'';
const APK='downloads/investment.apk';
const isAndroid=/Android/i.test(UA);
const isIOS=/iPhone|iPad|iPod/i.test(UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const inApp=()=>{try{return matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true||document.referrer.startsWith('android-app://')}catch(e){return false}};
const say=m=>{try{window.toast(m)}catch(e){}};
let dip=null,has=null;
window.addEventListener('beforeinstallprompt',e=>{dip=e});
window.addEventListener('appinstalled',()=>{dip=null});
if(inApp())document.documentElement.classList.add('inapp');

/* o instalador (APK) existe neste site? (evita baixar uma página de erro) */
async function hasApk(){
  if(has!==null)return has;
  try{const r=await fetch(APK,{method:'HEAD',cache:'no-store'});has=r.ok&&!/text\/html/i.test(r.headers.get('content-type')||'')}catch(e){has=false}
  return has;
}
function info(title,html){
  modalTitle.textContent=title;modalBody.innerHTML=html;const old=modalSave.textContent;modalSave.textContent='Entendi';
  modalSave.onclick=()=>closeModal();modal.classList.add('show');
  const mo=new MutationObserver(()=>{if(!modal.classList.contains('show')){modalSave.textContent=old;mo.disconnect()}});mo.observe(modal,{attributes:true,attributeFilter:['class']});
}
const steps=a=>'<ol class="apk-steps">'+a.map(x=>`<li>${x}</li>`).join('')+'</ol>';
const GUIDE={
 apk:()=>info('Baixando o aplicativo…',steps(['Quando o download terminar, toque na notificação ou abra o app <b>Arquivos › Downloads</b> e toque em <b>INVESTMENT.apk</b>.','Se o Android avisar que “apps desconhecidos não são permitidos”, toque em <b>Configurações</b> e ative <b>Permitir desta fonte</b>. Depois volte e toque em <b>Instalar</b>.','Abra o INVESTMENT e entre com a mesma conta do site: seus dados aparecem sozinhos.'])+'<p class="small muted" style="margin-top:10px">Dica: o aplicativo só precisa ser baixado uma vez. Ele se atualiza junto com o site.</p>'),
 pwa:()=>info('Instalar o aplicativo',`<p class="sub" style="margin:0 0 10px">O instalador (APK) ainda não foi publicado neste site. Você já pode instalar agora pelo navegador, com o mesmo ícone e funcionando offline:</p>`+steps(['No <b>Chrome</b>, toque no menu <b>⋮</b> (canto superior).','Toque em <b>Instalar aplicativo</b> (ou <b>Adicionar à tela inicial</b>).','Confirme. O ícone do INVESTMENT aparece na sua tela inicial.'])),
 ios:()=>info('Instalar no iPhone / iPad',steps(['Abra este site no <b>Safari</b>.','Toque no botão <b>Compartilhar</b> (quadrado com seta).','Toque em <b>Adicionar à Tela de Início</b> e confirme.'])+'<p class="small muted" style="margin-top:10px">No iPhone o aplicativo é instalado pelo Safari (não existe arquivo APK, que é só do Android).</p>'),
 desktop:()=>info('Aplicativo para celular',`<p class="sub" style="margin:0 0 10px">O arquivo <b>APK</b> é para celulares <b>Android</b>. Abra este endereço no celular e toque em “Baixar aplicativo”.</p><p class="sub" style="margin:0">No computador, use o <b>Chrome</b> ou o <b>Edge</b> e clique no ícone de instalar, na barra de endereço.</p>`)
};
async function baixar(){
  if(inApp())return say('O aplicativo já está instalado ✓');
  if(isIOS)return GUIDE.ios();
  if(!isAndroid){if(dip){dip.prompt();return}return GUIDE.desktop()}
  if(await hasApk()){
    const a=document.createElement('a');a.href=APK;a.download='INVESTMENT.apk';a.rel='noopener';document.body.append(a);a.click();a.remove();
    setTimeout(GUIDE.apk,700);return;
  }
  if(dip){dip.prompt();return}
  GUIDE.pwa();
}
window.invBaixarApp=baixar;

/* botões: Configurações e tela de login (só no Android, fora do app) */
const row=$('#instRow');if(row&&inApp())row.hidden=true;
const b=$('#instBtn');if(b)b.onclick=baixar;
const note=$('.anote');
if(note&&isAndroid&&!inApp()){const x=document.createElement('button');x.type='button';x.className='btn applink';x.id='aApp';x.innerHTML='📲 Baixar aplicativo para Android';x.onclick=baixar;note.before(x)}
})();

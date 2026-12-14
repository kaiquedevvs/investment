/* ===== BANCO DE DADOS ONLINE (Supabase): contas e dados na nuvem ===== */
(()=>{
const C=window.INV_DB||{};if(!C.url||!C.key)return;
const LS=localStorage,SS=sessionStorage,$=s=>document.querySelector(s);
const api=async(p,o,t)=>{let r=await fetch(C.url+p,{...o,headers:{'content-type':'application/json',apikey:C.key,...(t?{Authorization:'Bearer '+t}:{}),...(o&&o.headers)}}),j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.msg||j.error_description||j.message||j.error||('erro '+r.status));return j};
const sessionId=()=>SS.inv_sess||LS.inv_sess;
const readToken=store=>{try{return JSON.parse(store.inv_tok||'null')}catch{return null}};
function tokenStore(){return SS.inv_sess?SS:LS}
function tok(){
  const id=sessionId(),value=readToken(tokenStore());
  return id&&value?.uid===id&&(!window.CU||window.CU.id===id)?value:null;
}
// Older versions kept session-only credentials in localStorage.
if(SS.inv_sess&&!SS.inv_tok&&readToken(LS)?.uid===SS.inv_sess){
  SS.inv_tok=LS.inv_tok;
  if(!LS.inv_sess)LS.removeItem('inv_tok');
}else if(!sessionId())LS.removeItem('inv_tok');
const refreshed=new Map();
async function fresh(){
  const t=tok();if(!t||Date.now()<t.exp-60000)return t;
  if(!refreshed.has(t.uid)){
    refreshed.set(t.uid,(async()=>{
      const j=await api('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:t.refresh})});
      if(tok()?.refresh!==t.refresh)return tok();
      return updateToken(j);
    })().finally(()=>refreshed.delete(t.uid)));
  }
  return refreshed.get(t.uid);
}
function updateToken(j){
  const t=tok();if(!t)return null;
  const next={access:j.access_token,refresh:j.refresh_token||t.refresh,uid:t.uid,exp:Date.now()+(j.expires_in||3600)*1000};
  tokenStore().inv_tok=JSON.stringify(next);
  return next;
}
window.invCloud={api,fresh,session:tok,token:async()=>(await fresh())?.access||null,setSession:updateToken};
let syncTimer;
function scheduleSync(delay=900){clearTimeout(syncTimer);syncTimer=setTimeout(sync,delay)}
const saveLocal=save;
window.save=()=>{
  db._ts=Math.max(Date.now(),(db._ts||0)+1);
  saveLocal();scheduleSync();
};
const snapshot=(key)=>{try{return JSON.parse(LS[key]||'null')}catch{return null}};

const ERR={'Invalid login credentials':'E-mail ou senha incorretos.','User already registered':'Este e-mail já tem conta. Use "Entrar".','Email not confirmed':'Confirme seu e-mail (veja a caixa de entrada) antes de entrar.','Invalid TOTP code entered':'Código incorreto. Confira o horário do celular.','Email rate limit exceeded':'Muitos e-mails enviados. Tente de novo em alguns minutos.','New password should be different from the old password.':'A nova senha precisa ser diferente da anterior.'};
const msg=(t,g)=>{aMsg.className=g?'g':'';aMsg.textContent=t};
const bad=m=>{msg(m);aform.classList.remove('shake');void aform.offsetWidth;aform.classList.add('shake');aGo.disabled=false};
const strong=p=>p.length>=8&&/[A-Za-z]/.test(p)&&/\d/.test(p);
const logo=()=>($('.logo img')||{}).src||'';

/* conclui o login (senha, Google, link de e-mail ou 2ª etapa) e guarda a sessão */
async function finish(s,user,em){
 const uid=user.id,md=user.user_metadata||{},name=md.name||md.full_name||(em||user.email||'').split('@')[0],t={access:s.access_token,refresh:s.refresh_token,uid,exp:Date.now()+(s.expires_in||3600)*1000};
 const rows=await api('/rest/v1/user_data?id=eq.'+uid+'&select=data',{},t.access),k='investment_v1_'+uid;
 const remote=rows[0]?.data,local=snapshot(k),base=snapshot('inv_base_'+uid);
 if(remote&&(!local||(base?local._ts===base._ts:(local._ts||0)<=(remote._ts||0)))){
   LS[k]=JSON.stringify(remote);LS['inv_base_'+uid]=JSON.stringify(remote);
 }
 const store=aR.checked?LS:SS;
 SS.removeItem('inv_sess');SS.removeItem('inv_tok');
 if(store===LS||LS.inv_sess===uid){LS.removeItem('inv_sess');LS.removeItem('inv_tok')}
 store.inv_tok=JSON.stringify(t);
 const us=JSON.parse(LS.inv_users||'[]').filter(u=>u.id!==uid);us.push({id:uid,name,email:em||user.email,salt:'',hash:'cloud'});LS.inv_users=JSON.stringify(us);(aR.checked?LS:SS).inv_sess=uid;
 msg('Bem-vindo, '+name+'!',1);aform.classList.add('ok');setTimeout(()=>location.reload(),600)}

/* ---------- 2ª etapa (verificação em duas etapas) ---------- */
let pend=null;
function showMfa(){
 aform.classList.add('mfa');
 if(!$('#aMfaF')){const f=document.createElement('div');f.className='field mfa-f';f.id='aMfaF';f.innerHTML='<label for="aCode">Código do aplicativo autenticador</label><input id="aCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000"><a href="#" id="aBack" class="alink">← Voltar</a>';$('#aMsg').before(f);$('#aBack').onclick=e=>{e.preventDefault();pend=null;aform.classList.remove('mfa');aGo.textContent=aform.classList.contains('reg')?'Criar minha conta':'Entrar';msg('')}}
 aGo.textContent='Verificar código';asub.textContent='Verificação em duas etapas';msg('Digite o código de 6 números do seu aplicativo.',1);aGo.disabled=false;setTimeout(()=>$('#aCode').focus(),50)}

auth.addEventListener('submit',async e=>{if(e.target.id==='rform')return;e.stopPropagation();e.preventDefault();
const em=aE.value.trim().toLowerCase(),p=aP.value,up=aform.classList.contains('reg');
if(pend){const code=($('#aCode').value||'').replace(/\s/g,'');if(!/^\d{6}$/.test(code))return bad('Digite os 6 números do aplicativo.');
 try{aGo.disabled=true;const a=pend.session.access_token,ch=await api('/auth/v1/factors/'+pend.factor+'/challenge',{method:'POST',body:'{}'},a),v=await api('/auth/v1/factors/'+pend.factor+'/verify',{method:'POST',body:JSON.stringify({challenge_id:ch.id,code})},a);await finish(v,pend.user,pend.em)}catch(err){bad(ERR[err.message]||err.message)}return}
if(!/^\S+@\S+\.\S+$/.test(em))return bad('Informe um e-mail válido.');if(p.length<6)return bad('A senha precisa ter ao menos 6 caracteres.');
if(up){if(!aN.value.trim())return bad('Informe seu nome.');if(p!==aP2.value)return bad('As senhas não conferem.');if(!strong(p))return bad('Crie uma senha com ao menos 8 caracteres, com letras e números.')}
try{aGo.disabled=true;aMsg.className='g';aMsg.textContent='Conectando…';let j;
if(up){j=await api('/auth/v1/signup',{method:'POST',body:JSON.stringify({email:em,password:p,data:{name:aN.value.trim()}})});if(!j.access_token)throw new Error('Confirme seu e-mail para entrar.')}
else j=await api('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email:em,password:p})});
const fac=((j.user&&j.user.factors)||[]).find(f=>f.factor_type==='totp'&&f.status==='verified');
if(fac&&!up){pend={session:j,user:j.user,em,factor:fac.id};return showMfa()}
await finish(j,j.user,em)}
catch(err){bad(ERR[err.message]||err.message)}},true);

/* ---------- "Esqueci minha senha" ---------- */
(()=>{const a=document.createElement('a');a.href='#';a.id='aForgot';a.className='alink inonly';a.textContent='Esqueci minha senha';
 const r=aform.querySelector('.rem');r&&r.after(a);
 a.onclick=async e=>{e.preventDefault();const em=aE.value.trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(em))return bad('Digite seu e-mail acima e toque em "Esqueci minha senha".');
  try{msg('Enviando…',1);await api('/auth/v1/recover?redirect_to='+encodeURIComponent(location.origin+location.pathname),{method:'POST',body:JSON.stringify({email:em})});msg('Se este e-mail tiver conta, enviamos um link para criar uma nova senha. Veja também o spam.',1)}
  catch(err){msg(ERR[err.message]||'Não foi possível enviar agora. Tente de novo em alguns minutos.')}}})();

/* ---------- Entrar com Google (só aparece se estiver ativado no Supabase) ---------- */
api('/auth/v1/settings').then(s=>{if(!(s&&s.external&&s.external.google))return;
 const d=document.createElement('div');d.className='adiv inonly';d.innerHTML='<span>ou</span>';
 const b=document.createElement('button');b.type='button';b.id='aGoogle';b.className='btn inonly';b.innerHTML='<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg> Entrar com Google';
 b.onclick=()=>{location.href=C.url+'/auth/v1/authorize?provider=google&redirect_to='+encodeURIComponent(location.origin+location.pathname)};
 aGo.after(d,b)}).catch(()=>{});

/* ---------- retorno de links (recuperar senha, Google, confirmação de e-mail) ---------- */
(async()=>{const raw=location.hash.replace(/^#/,'');if(!/access_token=|error_description=/.test(raw))return;
 document.documentElement.dataset.authCallback='1';
 const hp=new URLSearchParams(raw);history.replaceState(null,'',location.pathname+location.search);
 if(hp.get('error_description')){setTimeout(()=>msg((hp.get('error_description')||'').replace(/\+/g,' ')),2800);return}
 const s={access_token:hp.get('access_token'),refresh_token:hp.get('refresh_token'),expires_in:+hp.get('expires_in')||3600};
 LS.removeItem('inv_sess');SS.removeItem('inv_sess');
 try{const user=await api('/auth/v1/user',{},s.access_token);
  if(hp.get('type')==='recovery')return recovery(s,user);
  aR.checked=false;await finish(s,user,user.email)}
 catch(err){setTimeout(()=>msg('O link expirou ou é inválido. Peça um novo.'),2800)}})();
function recovery(s,user){
 const f=document.createElement('form');f.id='rform';f.className='acard';
 f.innerHTML=`<div class="ahead"><img src="${logo()}" alt=""><div><b>INVESTMENT</b><small>Criar nova senha</small></div></div><div class="field"><label for="rP">Nova senha</label><input id="rP" type="password" autocomplete="new-password"></div><div class="field"><label for="rP2">Repita a nova senha</label><input id="rP2" type="password" autocomplete="new-password"></div><div id="rMsg" role="alert" style="min-height:18px;font-size:12px;color:#ff9a9a;margin-bottom:8px"></div><button class="btn primary" id="rGo">Salvar nova senha</button>`;
 auth.append(f);auth.classList.add('rec');setTimeout(()=>{spl.classList.add('gone');f.classList.add('show');$('#rP').focus()},2700);
 f.onsubmit=async e=>{e.preventDefault();const p=$('#rP').value,m=$('#rMsg');m.style.color='#ff9a9a';
  if(!strong(p)){m.textContent='Use ao menos 8 caracteres, com letras e números.';return}if(p!==$('#rP2').value){m.textContent='As senhas não conferem.';return}
  try{$('#rGo').disabled=true;await api('/auth/v1/user',{method:'PUT',body:JSON.stringify({password:p})},s.access_token);m.style.color='#8df0ad';m.textContent='Senha alterada! Entrando…';aR.checked=false;await finish(s,user,user.email)}
  catch(err){$('#rGo').disabled=false;m.style.color='#ff9a9a';m.textContent=ERR[err.message]||err.message}}}

/* Last acknowledged data lets independent offline edits on two devices be combined. */
function mergeChanges(base,local,remote){
  const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(equal(base,local))return remote;
  if(equal(base,remote)||equal(local,remote))return local;
  const plain=x=>x&&typeof x==='object'&&!Array.isArray(x);
  if(plain(base)&&plain(local)&&plain(remote)){
    const result={};
    for(const key of new Set([...Object.keys(local),...Object.keys(remote)])){
      const value=mergeChanges(base[key],local[key],remote[key]);
      if(value!==undefined)result[key]=value;
    }
    return result;
  }
  if([base,local,remote].every(a=>Array.isArray(a)&&a.every(x=>x&&x.id!=null))){
    const maps=[base,local,remote].map(a=>new Map(a.map(x=>[x.id,x])));
    return [...new Set([...maps[1].keys(),...maps[2].keys()])]
      .map(id=>mergeChanges(...maps.map(m=>m.get(id)))).filter(x=>x!==undefined);
  }
  return local;
}
let syncing=false;
async function sync(){
  if(syncing||!navigator.onLine||!window.CU)return;
  if(document.getElementById('modal')?.classList.contains('show'))return;
  syncing=true;
  try{
    const t=await fresh();if(!t)return;
    const current=()=>tok()?.uid===t.uid&&KEY==='investment_v1_'+t.uid;
    if(!current())return;
    const url='/rest/v1/user_data?id=eq.'+encodeURIComponent(t.uid);
    const rows=await api(url+'&select=data,updated_at',{},t.access);
    if(!current())return;
    const row=rows[0],remote=row?.data,baseKey='inv_base_'+t.uid,base=snapshot(baseKey);
    const dirty=base?db._ts!==base._ts:(db._ts||0)>(remote?._ts||0);
    if(remote&&!dirty){
      if(!base||base._ts!==remote._ts){
        LS[baseKey]=JSON.stringify(remote);LS[KEY]=JSON.stringify(remote);db=remote;renderAll();
      }
      return;
    }
    const local=JSON.parse(JSON.stringify(db));
    const next={...(base&&remote?mergeChanges(base,local,remote):local)};
    next._ts=Math.max(Date.now(),(remote?._ts||0)+1,(local._ts||0)+1);
    const body={data:next,updated_at:new Date(next._ts).toISOString()};
    let result;
    if(row){
      const version=row.updated_at?'eq.'+encodeURIComponent(row.updated_at):'is.null';
      result=await api(url+'&updated_at='+version+'&select=id',{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify(body)},t.access);
    }else{
      result=await api('/rest/v1/user_data?select=id',{method:'POST',headers:{Prefer:'resolution=ignore-duplicates,return=representation'},body:JSON.stringify({...body,id:t.uid})},t.access);
    }
    if(!current())return;
    if(!result.length){scheduleSync();return}
    const changedDuringSave=db._ts!==local._ts;
    const merged=changedDuringSave?mergeChanges(local,db,next):next;
    if(changedDuringSave)merged._ts=Math.max(merged._ts||0,next._ts+1);
    LS[baseKey]=JSON.stringify(next);LS[KEY]=JSON.stringify(merged);db=merged;renderAll();
    if(changedDuringSave)scheduleSync();
  }catch(e){console.warn('Sincronização adiada',e.message)}
  finally{syncing=false}
}
window.invSync=sync;
setTimeout(sync,3500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
window.addEventListener('online',()=>scheduleSync(200));
setInterval(()=>{if(!document.hidden)sync()},60000);

})();

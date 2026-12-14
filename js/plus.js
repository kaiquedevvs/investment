(()=>{
const $=s=>document.querySelector(s)
const panel=document.createElement('section')
panel.className='iv'
panel.innerHTML=`<div class="ivrow"><strong>Planejamento do mês</strong><button id="ivplan">Minha assinatura</button></div>
<div id="ivnumbers"></div><details><summary>Simular orçamento familiar</summary>
<p>Some ao seu mês apenas valores que ainda não foram lançados. A simulação fica nesta conta.</p>
<form id="ivform"><label>Outra renda (R$)<input type="number" step=".01" min="0" name="income"></label><label>Outras despesas (R$)<input type="number" step=".01" min="0" name="cost"></label><label>Quanto guardar (R$)<input type="number" step=".01" min="0" name="target"></label><button>Salvar cenário</button></form><script src="../js/config.js"></script><script>const form=document.getElementById("contact");if(window.INV_SERVER){form.action=window.INV_SERVER+"/api/contact"}else{form.innerHTML="<p>Formulário temporariamente indisponível.</p>"}</script><output id="ivout"></output></details>`
;($('#home')||$('#dashboard')).prepend(panel)
const dlg=document.createElement('dialog')
dlg.className='iv';document.body.append(dlg)
let status,locked=true,uid='',busy=false,stamp=''
function draw(){
 const now=new Date(),month=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')
 const rows=db.transactions.filter(t=>t.date?.startsWith(month)),done=rows.filter(t=>t.status!=='pending')
 const net=a=>a.reduce((n,t)=>n+(t.type==='income'?1:-1)*Math.round(t.amount*100),0)/100
 const spent={},seen=new Set();let repeats=0
 for(const t of done.filter(t=>t.type==='expense')){
  const key=JSON.stringify([t.desc?.trim().toLowerCase(),t.date,t.amount])
  if(seen.has(key))repeats++;seen.add(key)
  const cat=t.cat||'Outros';if(Object.hasOwn(spent,cat))spent[cat]+=Number(t.amount);else Object.defineProperty(spent,cat,{value:Number(t.amount),writable:true,enumerable:true})
 }
 const top=Object.entries(spent).sort((a,b)=>b[1]-a[1])[0]
 const forecast=net(rows)
 $('#ivnumbers').innerHTML=rows.length?`<div class="ivgrid"><div>Resultado realizado<b>${brl(net(done))}</b></div><div>Previsto no mês<b>${brl(forecast)}</b></div></div><p>Inclui pendências lançadas. ${forecast<0?'Faltam '+brl(-forecast)+' para equilibrar o mês.':forecast===0?'Entradas e saídas se equilibram.':'Há uma sobra prevista de '+brl(forecast)+'.'}</p>${top?'<p>Maior gasto por categoria · '+esc(top[0])+' · '+brl(top[1])+'</p>':''}${repeats?'<button onclick="go(\'transactions\')">Revisar possíveis duplicidades ('+repeats+')</button>':''}`:`<p>Comece com sua renda e uma conta do mês para ver quanto pode sobrar.</p><button onclick="openModal('income')">Registrar renda</button> <button onclick="openModal('expense')">Registrar despesa</button>`
 const f=$('#ivform')
 const update=()=>{const d=new FormData(f),n=forecast+Number(d.get('income'))-Number(d.get('cost'))-Number(d.get('target'));$('#ivout').textContent=(n<0?'Faltam ':'Sobram ')+brl(Math.abs(n))+' após a reserva.'}
 f.oninput=update;f.onsubmit=e=>{e.preventDefault();db.family=Object.fromEntries(new FormData(f));save();update();$('#ivout').textContent+=' Cenário salvo.'}
 if(!f.contains(document.activeElement))for(const k of ['income','cost','target'])f.elements[k].value=db.family?.[k]||''
 update()
 const r=$('#ivreport')
 if(r)r.textContent=rows.length?'Mês atual com pendências · '+brl(forecast)+(top?' | Maior despesa por categoria · '+top[0]+' '+brl(top[1]):''):'Sem movimentações neste mês.'
}
async function call(path,data={}){
 const token=await invCloud.token()
 const r=await fetch(window.invApi()+'/api/'+path,{method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify(data)})
 const j=await r.json();if(!r.ok)throw Error(j.error.message);return j
}
const date=t=>new Date(t).toLocaleDateString('pt-BR')
function show(){
 const s=status
 dlg.innerHTML=`<div class="ivrow"><strong>INVESTMENT</strong>${locked?'':'<button data-do="close">Fechar</button>'}</div>
 <h2>Um plano, acesso completo</h2>
 <p>${!s?'Não foi possível verificar o acesso. Confira a conexão e a configuração do servidor.':s.paid?(s.state==='ending'?'Renovação cancelada. Acesso até ':'Assinatura ativa até ')+date(s.paid):s.access?'Teste sem cartão até '+date(s.trial)+'.':'Acesso expirado. Seus registros continuam disponíveis para exportação.'}</p>
 ${s&&!s.sub?`<div class="ivgrid"><button data-do="monthly">Mensal<b>R$ 9,90</b>por mês</button><button data-do="annual">Anual · poupe 24%<b>R$ 89,90</b>R$ 7,49/mês</button></div><p>A cobrança começa na contratação, mesmo durante o teste. Renovação automática por mês ou ano. Cancele no portal da assinatura.</p>`:''}
 ${s?.managed?'<button data-do="portal">Pagamentos e cancelamento</button>':''}
 ${s?.admin?'<button data-do="admin">Painel de assinantes</button>':''}
 <button data-do="refresh">Atualizar acesso</button> <button data-do="export">Baixar meus dados</button> <button data-do="exit">Sair</button>
 <p><a href="./contato/">Contato</a> · <a href="./termos/">Termos</a></p><div role="status"></div>`
 if(!dlg.open)dlg.showModal()
}
dlg.oncancel=e=>{if(locked)e.preventDefault()}
async function refresh(){
 if(busy)return
 busy=true;const id=uid
 try{status=await call('status')}catch{status=null}finally{busy=false}
 if(id!==uid)return
 locked=!status?.access
 if(locked||dlg.open||location.search.includes('plano='))show()
}
dlg.onclick=async e=>{
 const b=e.target.closest('button'),a=b?.dataset.do;if(!a)return
 const msg=dlg.querySelector('[role=status]')
 if(a==='close')return dlg.close()
 if(a==='refresh')return refresh()
 if(a==='export')return backup()
 if(a==='exit'){for(const store of [localStorage,sessionStorage])for(const k of ['inv_sess','inv_tok'])store.removeItem(k);location.replace('./');return}
 b.disabled=true
 try{
  if(a==='admin'){
   const list=await call('admin')
   msg.textContent='Últimas contas ('+list.length+') · Pagas vigentes: '+list.filter(x=>Date.parse(x.paid_until)>Date.now()).length
   for(const m of list){const p=document.createElement('p');p.textContent=m.id+' · '+m.state+' · '+date(m.paid_until||m.trial_end);msg.append(p)}
   return
  }
  const j=await call(a==='portal'?'portal':'checkout',{plan:a})
  location.assign(j.url)
 }catch(err){msg.textContent=err.message}finally{b.disabled=false}
}
$('#ivplan').onclick=show
$('#settings').insertAdjacentHTML('afterbegin','<button class="btn" id="ivmanage">Minha assinatura</button>')
$('#ivmanage').onclick=show
$('#reports').insertAdjacentHTML('afterbegin','<p class="iv" id="ivreport"></p>')
setInterval(()=>{
 if(!window.CU)return
 if(uid!==CU.id){uid=CU.id;stamp='';refresh()}
 const key=[db._ts,db.transactions.length,month(),todayISO(),db.family?.target].join('/')
 if(stamp!==key){stamp=key;draw()}
},500)
setInterval(()=>{if(uid&&!document.hidden)refresh()},300000)
window.addEventListener('online',()=>{if(uid)refresh()})
})()

(()=>{
const $=s=>document.querySelector(s)
const panel=document.createElement('section')
panel.className='iv'
panel.innerHTML=`<div class="ivrow"><strong>Planejamento do mês</strong></div>
<div id="ivnumbers"></div><details><summary>Simular orçamento familiar</summary>
<p>Some ao seu mês apenas valores que ainda não foram lançados. A simulação fica nesta conta.</p>
<form id="ivform"><label>Outra renda (R$)<input type="number" step=".01" min="0" name="income"></label><label>Outras despesas (R$)<input type="number" step=".01" min="0" name="cost"></label><label>Quanto guardar (R$)<input type="number" step=".01" min="0" name="target"></label><button>Salvar cenário</button></form><output id="ivout"></output></details>`
;($('#home')||$('#dashboard')).prepend(panel)
let uid='',stamp=''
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
$('#reports').insertAdjacentHTML('afterbegin','<p class="iv" id="ivreport"></p>')
setInterval(()=>{
 if(!window.CU)return
 if(uid!==CU.id){uid=CU.id;stamp=''}
 const key=[db._ts,db.transactions.length,month(),todayISO(),db.family?.target].join('/')
 if(stamp!==key){stamp=key;draw()}
},500)
})()

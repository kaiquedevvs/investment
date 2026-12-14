/* ===== INÍCIO COMPLETO + ATIVIDADES (lista agrupada por data), no estilo do app de referência ===== */
(()=>{
if(typeof db==='undefined')return;
const $=s=>document.querySelector(s),PAL=['#30d848','#99efab','#1c9041','#d8fbe0','#55b378','#42754c','#aac9ae'],
ym=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'),
dm=d=>new Date(d+'T12:00').toLocaleDateString('pt-BR',{day:'numeric',month:'short'}).replace('.','');
const paid=x=>x.status!=='pending';
const ico=x=>`<span class="rx-ic ${x.type==='income'?'in':''}">${esc((x.desc||'?').trim()[0]||'?').toUpperCase()}</span>`;
const val=x=>`<b class="rx-v ${x.type==='income'?'in':''}">${x.type==='income'?'+':'−'}${brl(x.amount)}</b>`;
const row=x=>`<div class="rx" ${window.editTx?`onclick="editTx(${x.id})"`:''}>${ico(x)}<div class="rx-t"><b>${esc(x.desc)}</b><span>${[esc(x.cat||''),esc(x.pay||''),paid(x)?'':'Pendente'].filter(Boolean).join(' · ')}</span></div>${val(x)}</div>`;

/* ----- início ----- */
const home=$('#home');
if(home){const ex=document.createElement('div');ex.id='homeX';home.append(ex);
 window.__homeX=()=>{const cur=ym(),M=db.transactions.filter(x=>x.type==='expense'&&paid(x)&&(x.date||'').slice(0,7)===cur),tot=M.reduce((s,x)=>s+x.amount,0),
 by={};M.forEach(x=>by[x.cat||'Outros']=(by[x.cat||'Outros']||0)+x.amount);const cats=Object.entries(by).sort((a,b)=>b[1]-a[1]),
 days=new Date(new Date().getFullYear(),new Date().getMonth()+1,0).getDate(),A=Array(days).fill(0);M.forEach(x=>A[+x.date.slice(8,10)-1]+=x.amount);let a=0;const td=new Date().getDate(),C=A.map(v=>a+=v).slice(0,td),mx=Math.max(1,a),
 pts=C.map((v,i)=>(i/(days-1)*300).toFixed(1)+','+(70-v/mx*64).toFixed(1)).join(' '),
 subs=M.filter(x=>x.cat==='Assinaturas').reduce((s,x)=>s+x.amount,0),
 fat=invoiceTotal(invoiceMonth(todayISO(),db.cardClose)),
 parc=db.transactions.filter(x=>!paid(x)&&/\(\d+\/\d+\)/.test(x.desc||'')).length,
 lim=db.budgets.reduce((s,b)=>s+b.limit,0),us=db.budgets.reduce((s,b)=>s+db.transactions.filter(x=>x.type==='expense'&&paid(x)&&x.cat===b.cat&&(x.date||'').slice(0,7)===cur).reduce((t,x)=>t+x.amount,0),0),
 rec=db.transactions.slice().sort((p,q)=>(q.date||'').localeCompare(p.date||'')).slice(0,5);
 ex.innerHTML=`<div class="hx-c"><small>Gastos do mês</small><b class="hx-b">${brl(tot)}</b><svg viewBox="0 0 300 76" preserveAspectRatio="none"><defs><linearGradient id="hxg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#30d848" stop-opacity=".25"/><stop offset="1" stop-color="#30d848" stop-opacity="0"/></linearGradient></defs>${C.length>1?`<polygon points="0,76 ${pts} ${((C.length-1)/(days-1)*300).toFixed(1)},76" fill="url(#hxg)"/><polyline points="${pts}" fill="none" stroke="#30d848" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`:''}</svg></div>
 <div class="hx-c" onclick="go('reports')"><small>Gastos por categoria · este mês</small><b class="hx-b">${brl(tot)}</b><div class="hx-bar">${cats.length?cats.map(([k,v],i)=>`<i style="flex:${v};background:${PAL[i%7]}" title="${esc(k)}"></i>`).join(''):'<i style="flex:1;background:#232326"></i>'}</div><small style="text-align:right">${cats.length} categoria${cats.length===1?'':'s'}</small></div>
 <div class="hx-c"><div class="hx-h"><small>Transações recentes</small><button onclick="go('transactions')">Ver tudo</button></div>${rec.length?rec.map(row).join(''):'<div class="empty">Nada por aqui ainda. Lance uma despesa ou importe o extrato.</div>'}</div>
 <div class="hx-h" style="margin:6px 4px 10px"><small>Seus widgets</small></div><div class="hx-g"><button onclick="go('transactions')"><small>Assinaturas</small><b>${brl(subs)}</b><small>Neste mês</small></button><button onclick="go('transactions')"><small>Fatura atual</small><b>${brl(fat)}</b><small>${fat?'Compras no cartão':'Sem compras'}</small></button><button onclick="go('transactions')"><small>Parcelamentos</small><b>${parc}</b><small>${parc?'Parcelas pendentes':'Sem parcelas'}</small></button><button onclick="go('budgets')"><small>Limite usado</small><b>${brl(us)}</b><small>${lim?'de '+brl(lim):'Defina limites'}</small></button></div>`};
 const _r=window.renderAll;window.renderAll=()=>{_r();try{window.__homeX()}catch(e){console.error(e)}};try{window.__homeX()}catch(e){}
}

/* ----- atividades ----- */
const T=$('#transactions');
if(T){const f=document.createElement('div');f.id='actFeed';f.innerHTML='<div class="af-ch"><button data-t="" class="on">Todos</button><button data-t="income">Entradas</button><button data-t="expense">Saídas</button></div><div id="afL"></div>';
 const tb=T.querySelector('.toolbar');tb&&tb.after(f);
 f.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{fTipo.value=b.dataset.t;renderTransactions()});
 const dl=d=>{const t=new Date(),n=Math.round((new Date(t.getFullYear(),t.getMonth(),t.getDate())-new Date(d+'T12:00'))/864e5);return n===0?'Hoje':n===1?'Ontem':n>1&&n<7?new Date(d+'T12:00').toLocaleDateString('pt-BR',{weekday:'long'}).replace(/^./,c=>c.toUpperCase()):dm(d)};
 const _t=window.renderTransactions;window.renderTransactions=()=>{_t();try{const q=(($('#searchTx')||{}).value||'').toLowerCase(),ty=fTipo.value,rows=db.transactions.filter(x=>((x.desc||'')+(x.cat||'')).toLowerCase().includes(q)&&(!ty||x.type===ty)&&(!fCat.value||x.cat===fCat.value)&&(!fMes.value||(x.date||'').slice(0,7)===fMes.value)).sort((a,b)=>(b.date||'').localeCompare(a.date||'')).slice(0,300);
  f.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===ty));let g='',h='';rows.forEach(x=>{if(x.date!==g){g=x.date;h+=`<div class="af-d">${dl(g)}</div>`}h+=row(x)});$('#afL').innerHTML=h||'<div class="empty">Nenhuma movimentação encontrada.</div>'}catch(e){console.error(e)}};
 try{renderTransactions()}catch(e){}
}
const _g=window.go;window.go=id=>{_g(id);if(id==='transactions'){pagetitle.textContent='Atividades';pagesub.textContent='Tudo o que entrou e saiu, por data.'}};
const bt=document.querySelector('#bnav [data-p="transactions"]');if(bt)bt.innerHTML='<i>⇄</i>Atividades';
})();


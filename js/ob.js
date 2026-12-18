/* ===== ABERTURA ESTILO APP (antes do login) + INÍCIO COM WIDGETS ===== */
(()=>{
const $=s=>document.querySelector(s),LS=localStorage,SS=sessionStorage;

/* ---------- abertura: 5 telas com informações do próprio site ---------- */
const logo=($('.logo img')||{}).src||'assets/logo-v2.webp';
const SL=[
['Suas finanças<br>em um só lugar',`<div class="ob-g"><div class="ob-c"><img src="${logo}" alt=""><div><small>Saldo disponível</small><b>R$ 4.820,00</b><small>Receitas menos despesas</small></div></div><div class="ob-c"><div><small>Gastos em Novembro</small><b>R$ 1.200,00</b><small style="color:#ff7a7a">↑ 60%</small></div><svg viewBox="0 0 120 40"><path d="M2 36 C20 30 30 6 50 10 S80 20 118 12" fill="none" stroke="#30d848" stroke-width="2"/><path d="M2 38 C25 34 45 30 65 32 S95 24 118 22" fill="none" stroke="#666" stroke-width="1.5" stroke-dasharray="3 3"/></svg></div><div class="ob-c"><div class="ob-st"><i style="background:#30d848"></i><i style="background:#20933c"></i><i style="background:#125e2b"></i></div><div><small>Contas a pagar</small><b>R$ 640,00</b></div></div><div class="ob-c add">+</div></div>`],
['Importe o extrato e<br>veja seus débitos',`<div class="ob-l"><span class="ob-f">⇩ extrato-novembro.ofx</span><div class="ob-r"><div>Netflix<span>07/11 · Assinaturas</span></div><em>− R$ 29,90</em></div><div class="ob-r"><div>Mercado Central<span>05/11 · Alimentação</span></div><em>− R$ 45,90</em></div><div class="ob-r"><div>Uber<span>04/11 · Transporte</span></div><em>− R$ 18,40</em></div><div class="ob-r"><div>Farmácia São João<span>02/11 · Saúde</span></div><em>− R$ 62,00</em></div></div>`],
['Orçamentos e metas<br>sob controle',`<div class="ob-l"><div class="ob-r" style="display:block"><div style="display:flex;justify-content:space-between"><span style="color:#fff;font-size:14px;display:inline">Alimentação</span><span style="display:inline">72%</span></div><div class="ob-pb"><i style="width:72%"></i></div></div><div class="ob-r" style="display:block"><div style="display:flex;justify-content:space-between"><span style="color:#fff;font-size:14px;display:inline">Lazer</span><span style="display:inline;color:#ff8f8f">91%</span></div><div class="ob-pb"><i style="width:91%;background:#ff7a7a"></i></div></div><div class="ob-r" style="display:block"><div style="display:flex;justify-content:space-between"><span style="color:#fff;font-size:14px;display:inline">Meta: reserva de emergência</span><span style="display:inline">64%</span></div><div class="ob-pb"><i style="width:64%"></i></div></div></div>`],
['Seu salário com<br>destino certo',`<div class="ob-don" style="background:conic-gradient(#30d848 0 50%,#20933c 0 65%,#125e2b 0 80%,#e8e8ea 0 100%)"></div><div class="ob-l" style="grid-template-columns:1fr 1fr;margin-top:18px;gap:8px;font-size:13px"><span>● Fixas 50%</span><span>● Flexíveis 15%</span><span>● Lazer 15%</span><span>● Investir 20%</span></div>`],
['Converse com a<br>Larissa, sua assistente',`<div class="ob-lar"><img src="assets/larissa-a-v2.webp" alt="Larissa"><div class="ob-bub">Você gastou 18% a menos em Lazer do que no mês passado. Quer guardar a diferença na sua meta?</div></div>`]];
const logged=LS.inv_sess||SS.inv_sess;
if(!logged&&!document.documentElement.dataset.authCallback&&!location.hash.includes('access_token=')&&!location.search.includes('code=')&&$('#auth')){
 const ob=document.createElement('div');ob.id='ob';
 ob.innerHTML=`<main class="in" aria-labelledby="public-title">
 <div class="ob-copy"><div class="ob-wordmark"><img src="assets/logo-v2.webp" alt="">INVESTMENT</div>
 <h1 id="public-title" class="ob-h">Suas finanças<br>em um só lugar<span>.</span></h1>
 <p class="ob-summary">Crie sua conta gratuita para organizar suas finanças.</p>
 <div class="ob-btns"><button class="ob-up" data-m="up">Criar conta</button><button class="ob-in" data-m="in">Entrar</button></div></div>
 <section class="ob-preview" aria-label="Exemplos dos recursos"><div class="ob-art">${SL.map(s=>`<div class="ob-s">${s[1]}</div>`).join('')}</div>
 <div class="ob-caption"><span aria-live="polite"></span><div><button type="button" aria-label="Exemplo anterior">‹</button><button type="button" aria-label="Próximo exemplo">›</button></div></div></section>
 <nav class="public-links" aria-label="Informações"><a href="./termos/">Termos de Uso</a><a href="./privacidade/">Privacidade</a><a href="./contato/">Contato</a></nav></main>`;
 document.body.append(ob);
 const captions=['Exemplo de painel','Exemplo de extrato','Exemplo de orçamento','Exemplo de salário','Exemplo de conversa'];
 const slides=[...ob.querySelectorAll('.ob-s')];
 let current=0;
 function show(n){
   current=(n+slides.length)%slides.length;
   slides.forEach((slide,i)=>slide.classList.toggle('on',i===current));
   ob.querySelector('.ob-caption span').textContent=captions[current];
 }
 const arrows=ob.querySelectorAll('.ob-caption button');
 arrows[0].onclick=()=>show(current-1);
 arrows[1].onclick=()=>show(current+1);
 show(0);
 ob.querySelectorAll('[data-m]').forEach(button=>button.onclick=()=>{
   ob.remove();
   document.querySelector('.atabs [data-m="'+button.dataset.m+'"]').click();
   document.querySelector('#spl')?.classList.add('gone');
   document.querySelector('#aform').classList.add('show');
   requestAnimationFrame(()=>document.querySelector(button.dataset.m==='up'?'#aN':'#aE').focus());
 });
 const form=$('#aform');
 if(form){
   const back=document.createElement('button');
   back.type='button';back.className='ob-back';back.textContent='‹ Voltar';
   back.onclick=()=>{document.body.append(ob);show(0);requestAnimationFrame(()=>ob.querySelector('.ob-up').focus())};
   form.prepend(back);
 }
}

/* ---------- início: saudação, widgets, atalhos e dica ---------- */
const dash=$('#dashboard');if(!dash||typeof db==='undefined')return;
const box=document.createElement('div');box.id='home';
box.innerHTML='<div class="hm-hi" id="hmHi"></div><div class="hm-top" id="hmTop"><button class="on" data-g="dashboard">Resumo</button><button data-g="transactions">Gastos</button><button data-g="goals">Metas</button><button data-g="investments">Investimentos</button><button class="eye" id="hmEye" aria-label="Ocultar valores">◉</button></div><section class="overview-panel" aria-label="Resumo e salário"><div class="hm-row" id="hmRow"></div></section><div class="hm-qa"><button onclick="openModal(\'expense\')"><i>－</i>Despesa</button><button onclick="openModal(\'income\')"><i>＋</i>Receita</button><button onclick="openImport()"><i>⇩</i>Extrato</button><button onclick="go(\'goals\')"><i>◎</i>Metas</button></div><div class="hm-tip" id="hmTip"></div>';
dash.prepend(box);box.querySelector('.overview-panel').append(document.getElementById('salary'));
box.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>go(b.dataset.g));
$('#hmEye').onclick=()=>{const p=$('#pv');p&&p.click()};
const mm=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
function spark(){const n=new Date(),cur=mm(n),pv=mm(new Date(n.getFullYear(),n.getMonth()-1,1)),days=31,A=Array(days).fill(0),B=Array(days).fill(0);
 db.transactions.forEach(x=>{if(x.type!=='expense'||x.status==='pending'||!x.date)return;const k=x.date.slice(0,7),d=+x.date.slice(8,10)-1;if(k===cur)A[d]+=x.amount;else if(k===pv)B[d]+=x.amount});
 let a=0,b=0;const ca=A.map(v=>a+=v),cb=B.map(v=>b+=v),mx=Math.max(1,a,b),today=n.getDate(),
 P=(arr,len)=>arr.slice(0,len).map((v,i)=>(i/(days-1)*200).toFixed(1)+','+(54-v/mx*50).toFixed(1)).join(' ');
 return{a:ca[today-1]||0,b:cb[today-1]||0,pa:P(ca,today),pb:P(cb,days)}}
function render(){const nm=(db.name||(window.CU&&CU.name)||'').split(' ')[0],hr=new Date().getHours();
 $('#hmHi').textContent=(hr<12?'Bom dia':hr<18?'Boa tarde':'Boa noite')+(nm?', '+nm:'');
 const T=totals(),s=spark(),pc=s.b?Math.round((s.a/s.b-1)*100):null,pend=db.transactions.filter(x=>x.type==='expense'&&x.status==='pending').reduce((t,x)=>t+x.amount,0),
 mo=new Date().toLocaleDateString('pt-BR',{month:'long'}),nacc=db.transactions.length;
 $('#hmRow').innerHTML=`<button class="hm-w" onclick="go('transactions')"><div><small>Saldo disponível</small><b>${brl(T.balance)}</b></div><small>${nacc} lançamento${nacc===1?'':'s'} · Receitas menos despesas</small></button>
 <button class="hm-w" onclick="go('reports')"><div><small>Gastos em ${mo}</small><b>${brl(s.a)}</b>${pc==null?'':`<span class="${pc>0?'up':'dn'}">${pc>0?'↑':'↓'} ${Math.abs(pc)}% vs mês passado</span>`}</div><svg viewBox="0 0 200 58" preserveAspectRatio="none"><polyline points="${s.pb}" fill="none" stroke="#666" stroke-width="1.5" stroke-dasharray="4 4"/><polyline points="${s.pa}" fill="none" stroke="#30d848" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
 <button class="hm-w" onclick="go('transactions')"><div><small>Contas a pagar</small><b>${brl(pend)}</b></div><small>${pend?'Despesas pendentes ou agendadas':'Tudo em dia'}</small></button>
`;
 const inc=totals(db.transactions.filter(x=>x.date&&x.date.slice(0,7)===mm(new Date()))).income,sv=T.balance>0?T.balance:0,rend=sv*0.01;
 $('#hmTip').innerHTML=sv>0?`<b>Seu dinheiro parado pode render</b><span>Se os ${brl(sv)} do saldo rendessem 1% ao mês (taxa de exemplo, não é promessa), seriam cerca de ${brl(rend)} por mês. Veja opções em Investimentos.</span>`:`<b>Comece registrando o que entra e sai</b><span>${inc?'Você já lançou receitas neste mês. Agora registre as despesas ou importe o extrato.':'Importe o extrato do banco para ver tudo organizado em segundos.'}</span>`}
const _r=window.renderAll;window.renderAll=()=>{_r();try{render()}catch(e){console.error(e)}};try{render()}catch(e){}

/* barra "Pergunte à Larissa" */
const ask=document.createElement('button');ask.id='askbar';ask.setAttribute('role','button');ask.tabIndex=0;ask.innerHTML='<span class="larissa-portrait"><img src="assets/larissa-a-v2.webp" alt="" class="larissa-thumb" width="34" height="34"></span><span>Larissa</span>';ask.setAttribute('aria-label','Pergunte à Larissa');
const open=()=>{const b=$('#aib');b&&b.click()};ask.onclick=open;(document.querySelector('.top .tb') || document.querySelector('.top')).append(ask);
})();

/* ===== INVESTMENT AI: notificações + assistente + automações ===== */
(()=>{
const $=s=>document.querySelector(s),LS=localStorage,h=(t,a,x)=>{let e=document.createElement(t);Object.assign(e,a||{});if(x!=null)e.innerHTML=x;return e};
const nrm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const ym=(d,k)=>{let t=new Date(d.getFullYear(),d.getMonth()+k,1);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')};
const dayAdd=n=>{let d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fmt=d=>d.split('-').reverse().join('/');
const exp=(l=db.transactions)=>l.filter(x=>x.type==='expense'&&x.status!=='pending');

/* --- previsão de fechamento --- */
function forecast(){let now=new Date(),m=month(),cur=m===todayISO().slice(0,7),d=cur?now.getDate():30,D=new Date(now.getFullYear(),now.getMonth()+1,0).getDate(),tx=db.transactions.filter(x=>x.date?.slice(0,7)===m),e=exp(tx).reduce((a,x)=>a+x.amount,0),pe=tx.filter(x=>x.type==='expense'&&x.status==='pending').reduce((a,x)=>a+x.amount,0),i=totals(tx).income,pi=tx.filter(x=>x.type==='income'&&x.status==='pending').reduce((a,x)=>a+x.amount,0),proj=cur?Math.max(e+pe,e/d*D):e+pe;return{e,proj,inc:i+pi,left:i+pi-proj,cur}}

/* --- notificações --- */
const NL=()=>db.notif=db.notif||[],NK=()=>db.nk=db.nk||{};let fresh=0;
function note(key,t,m){let k=NK();if(k[key])return;k[key]=1;NL().unshift({t,m,ts:Date.now(),r:0});NL().splice(80);fresh++;if(window.Notification&&Notification.permission==='granted'){try{new Notification(t,{body:m})}catch(e){}}}
function scan(){if(!window.CU)return;fresh=0;let td=todayISO(),tm=dayAdd(1),m=td.slice(0,7);
db.transactions.filter(x=>x.status==='pending').forEach(x=>{let w=x.type==='income'?'receber':'pagar';if(x.date<td)note('late'+x.id,'Conta atrasada',`${x.desc} (${brl(x.amount)}) venceu em ${fmt(x.date)}.`);else if(x.date===td)note('d0'+x.id,'Vence hoje',`${x.desc}: ${brl(x.amount)} a ${w}.`);else if(x.date===tm)note('d1'+x.id,'Vence amanhã',`${x.desc}: ${brl(x.amount)} a ${w}.`)});
db.budgets.forEach(b=>{let p=spent(b.cat)/b.limit;if(p>=1)note('b1'+b.cat+m,'Orçamento estourado',`${b.cat}: ${Math.round(p*100)}% do limite.`);else if(p>=.8)note('b8'+b.cat+m,'Orçamento em 80%',`${b.cat} já usou ${Math.round(p*100)}% de ${brl(b.limit)}.`)});
let bal=totals().balance;if(db.transactions.length&&bal<0)note('neg'+m,'Saldo negativo',`Seu saldo está em ${brl(bal)}.`);
let F=forecast();if(F.cur&&F.inc>0&&F.left<0)note('pv'+m,'Previsão preocupante',`No ritmo atual você fecha o mês ${brl(-F.left)} no vermelho.`);
let by={};exp().forEach(x=>(by[x.cat]=by[x.cat]||[]).push(x));db.transactions.filter(x=>x.type==='expense'&&x.date>=dayAdd(-7)).forEach(x=>{let o=(by[x.cat]||[]).filter(y=>y.id!==x.id);if(o.length>=3){let a=o.reduce((s,y)=>s+y.amount,0)/o.length;if(x.amount>a*2.5&&x.amount>50)note('an'+x.id,'Gasto fora do padrão',`${x.desc} (${brl(x.amount)}) é ${(x.amount/a).toFixed(1)}× a média de ${x.cat}.`)}});
let seen={};db.transactions.forEach(x=>{let k=x.desc+x.date+x.amount;if(seen[k])note('dp'+k,'Possível duplicidade',`"${x.desc}" aparece 2× em ${fmt(x.date)}.`);seen[k]=1});
let sb={};db.transactions.filter(x=>x.cat==='Assinaturas'&&x.date?.slice(0,7)===m).forEach(x=>{let k=nrm(x.desc).replace(/\(.*\)/,'').trim();if(sb[k])note('sb'+k+m,'Assinatura repetida',`"${x.desc}" foi lançada mais de uma vez neste mês.`);sb[k]=1});
(db.salary?.pays||[]).forEach(p=>{if(p.day&&+p.day===new Date().getDate())note('pay'+td+p.day,'Dia de pagamento 💰',`Receba e distribua: ${brl(p.amount)} para planejar na aba Meu salário.`)});
if(new Date().getDay()===0){let w=exp(db.transactions.filter(x=>x.date>=dayAdd(-7))).reduce((a,x)=>a+x.amount,0);note('wk'+td,'Resumo da semana',`Você gastou ${brl(w)} nos últimos 7 dias.`)}
bell();if(fresh)toast(`🔔 ${fresh} novo(s) alerta(s)`)}
function bell(){let n=NL().filter(x=>!x.r).length,b=$('#bl');if(b)b.innerHTML='🔔'+(n?`<span style="background:#ff7777;color:#200;border-radius:99px;padding:0 6px;margin-left:5px;font-size:10px">${n}</span>`:'')}

/* --- assistente (local + Claude opcional) --- */
const tot=(l,cat)=>l.filter(x=>x.type==='expense'&&x.status!=='pending'&&(!cat||nrm(x.cat+' '+x.desc).includes(cat))).reduce((a,x)=>a+x.amount,0);
function local(q){let n=nrm(q),m=month(),pm=ym(new Date(m+'-15T12:00'),-1),per=/passad|anterior/.test(n)?pm:/total|sempre|tudo|todos/.test(n)?null:m,L=db.transactions.filter(x=>!per||x.date?.slice(0,7)===per),lb=per===m?'neste mês':per===pm?'no mês passado':'no total';
let cats=[...new Set([...catsOut,...catsIn])].map(nrm),t=n.replace(/[?!.,]/g,' ').split(/\s+/).filter(w=>w.length>3&&!/quanto|gastei|gasto|tenho|meu|minha|mes|passado|total|esse|neste|sobre|qual|quais/.test(w));
if(/previs|fechar|fecho|projec/.test(n)){let F=forecast();return`Pelo ritmo atual, você fecha o mês com despesas de <b>${brl(F.proj)}</b> e receitas de ${brl(F.inc)}. Resultado previsto: <b>${brl(F.left)}</b>.`}
if(/saldo|sobr/.test(n))return`Seu saldo realizado é <b>${brl(totals().balance)}</b>. Patrimônio com investimentos: ${brl(totals().balance+db.investments.reduce((a,i)=>a+i.current,0))}.`;
if(/maior|onde.*(gasto|vai)|mais gast/.test(n)){let o={};exp(L).forEach(x=>o[x.cat]=(o[x.cat]||0)+x.amount);let r=Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,3);return r.length?`Maiores gastos ${lb}: `+r.map(([k,v])=>`<b>${esc(k)}</b> ${brl(v)}`).join(', ')+'.':'Sem despesas '+lb+'.'}
if(/pendente|pagar|vencer|venc|atras/.test(n)){let p=db.transactions.filter(x=>x.status==='pending').sort((a,b)=>a.date.localeCompare(b.date)).slice(0,6);return p.length?'Pendências: '+p.map(x=>`${esc(x.desc)} ${brl(x.amount)} (${fmt(x.date)})`).join('; ')+'.':'Nenhuma conta pendente. 🎉'}
if(/meta/.test(n))return db.goals.length?db.goals.map(g=>`<b>${esc(g.name)}</b> ${Math.round(g.saved/g.target*100)}%`).join(', ')+'.':'Você ainda não criou metas.';
if(/economi|poup/.test(n)){let x=totals(L);return x.income?`Você poupou <b>${Math.round((x.income-x.expense)/x.income*100)}%</b> da renda ${lb}. A referência é 20%.`:'Registre receitas para eu calcular sua taxa de economia.'}
if(/assinatura/.test(n)){let s=db.transactions.filter(x=>x.cat==='Assinaturas'&&x.date?.slice(0,7)===m);return s.length?'Assinaturas do mês: '+s.map(x=>`${esc(x.desc)} ${brl(x.amount)}`).join(', ')+`. Total ${brl(s.reduce((a,x)=>a+x.amount,0))}.`:'Nenhuma assinatura lançada neste mês.'}
if(/receita|ganhei|recebi/.test(n))return`Receitas ${lb}: <b>${brl(totals(L).income)}</b>.`;
if(/gast|despes|quanto|paguei/.test(n)){let k=t.find(w=>L.some(x=>nrm(x.cat+' '+x.desc).includes(w)))||cats.find(c=>n.includes(c));return k?`Gastos com "${esc(k)}" ${lb}: <b>${brl(tot(L,k))}</b>.`:`Despesas ${lb}: <b>${brl(totals(L).expense)}</b>.`}
if(/dica|ajud|melhor|como/.test(n)){let F=forecast(),o=[];if(F.left<0)o.push('corte gastos flexíveis para fechar o mês no azul');if(!db.budgets.length)o.push('use "Sugerir orçamentos" na aba Orçamento');if(!db.goals.length)o.push('crie uma meta de reserva de emergência');return o.length?'Minhas sugestões: '+o.join('; ')+'.':'Suas finanças estão organizadas. Considere aumentar os aportes em investimentos.'}
return'Posso responder sobre: <b>gastos por categoria</b> ("quanto gastei com delivery?"), <b>saldo</b>, <b>previsão do mês</b>, <b>maiores gastos</b>, <b>contas a pagar</b>, <b>metas</b>, <b>economia</b> e <b>assinaturas</b>. Com uma chave da API (em Configurações) respondo qualquer pergunta com Claude.'}
function contextFor(question) {
  const topic=nrm(question);
  const active=month();
  const period=/passad|anterior/.test(topic)?ym(new Date(active+'-15T12:00'),-1):active;
  const rows=db.transactions.filter(x=>x.date?.slice(0,7)===period);
  const sum=(list,key)=>Math.round(list.reduce((v,x)=>v+(Number(x[key])||0),0)*100)/100;
  const ctx={};
  if(/saldo|patrimonio/.test(topic)) ctx.saldoRealizado=totals().balance;
  if(/invest|patrimonio/.test(topic)) ctx.investimentos={aplicado:sum(db.investments,'invested'),atual:sum(db.investments,'current')};
  if(/meta|sonho/.test(topic)) ctx.metas={quantidade:db.goals.length,guardado:sum(db.goals,'saved'),objetivo:sum(db.goals,'target')};
  if(/pagar|receber|penden|atras/.test(topic)){
    const pending=rows.filter(x=>x.status==='pending');
    ctx.pendencias={mes:period,aPagar:sum(pending.filter(x=>x.type==='expense'),'amount'),aReceber:sum(pending.filter(x=>x.type==='income'),'amount')};
  }
  if(/gasto|gastei|despesa|econom|receita|renda|previs|fechar|orcamento|categoria|assinatura|ganhei/.test(topic)){
    const t=totals(rows);
    ctx.periodo={mes:period,receitas:t.income,despesas:t.expense};
    if(/gasto|gastei|despesa|categoria|assinatura/.test(topic)){
      const known=['Alimentação','Transporte','Assinaturas','Moradia','Saúde','Contas','Educação','Compras','Lazer'];
      const values={};
      exp(rows).forEach(x=>{const k=known.includes(x.cat)?x.cat:'Outros';values[k]=(values[k]||0)+Math.round(x.amount*100)});
      ctx.despesasPorCategoria=Object.fromEntries(Object.entries(values).map(([k,v])=>[k,v/100]));
    }
  }
  return ctx;
}
async function claude(q){let C=window.INV_AI||{},key=LS.inv_aikey||C.key;if(!document.getElementById('aiOnline')?.checked||(!key&&!C.proxy))return local(q);
const ctx=JSON.stringify(contextFor(q));
try{let tk=(C.proxy&&window.invCloud)?await window.invCloud.token():null;let r=await fetch(C.proxy||'https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json',...(tk?{authorization:'Bearer '+tk}:{}),...(!C.proxy&&key?{'x-api-key':key}:{}),'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:'claude-sonnet-5-5',max_tokens:700,system:'Você é o assistente financeiro do app INVESTMENT. Responda em português, curto e direto, usando só os dados fornecidos (valores em R$). Não é recomendação de investimento.',messages:[{role:'user',content:'Dados: '+ctx+'\n\nPergunta: '+q}]})}),j=await r.json();if(!j.content)throw (j.error&&j.error.message)||j.errorMessage||('resposta inesperada, código '+r.status);return esc(j.content.map(c=>c.text||'').join('')).replace(/\n/g,'<br>')}catch(e){return'Não consegui falar com a IA ('+esc(String(e))+'). Resposta local: '+local(q)}}
const aib=h('button',{id:'aib',title:'Assistente IA',onclick:()=>{aip.showModal();if(matchMedia("(hover:hover) and (pointer:fine)").matches)aiq.focus();else aip.querySelector(".ah button").focus()}},'✦'),aip=h('dialog',{id:'aip',ariaLabel:'Conversa com Larissa'},`<div class="ah"><b>✦ Assistente INVESTMENT</b><button type="button" aria-label="Fechar conversa" onclick="this.closest('dialog').close()">✕</button></div><div id="amsgs"><div class="b"><img class="lar-welcome" src="assets/larissa-b-v2.webp" alt=""><strong>Vamos olhar suas finanças?</strong>Me pergunte sobre seus gastos, saldo ou contas a pagar.</div></div><div class="ac">${['Quanto gastei com alimentação?','Previsão do mês','Contas a pagar','Onde gasto mais?'].map(x=>`<button>${x}</button>`).join('')}</div><form id="aif"><input id="aiq" aria-label="Mensagem para Larissa" placeholder="Escreva para a Larissa…" autocomplete="off"><button class="btn primary" aria-label="Enviar mensagem">Enviar</button></form><script src="../js/config.js"></script><script>const form=document.getElementById("contact");if(window.INV_SERVER){form.action=window.INV_SERVER+"/api/contact"}else{form.innerHTML="<p>Formulário temporariamente indisponível.</p>"}</script>`);
const permission=h('label',{className:'ai-permission'},'<input id="aiOnline" type="checkbox"><span>Usar a IA da Anthropic. Ao enviar, ela receberá minha pergunta e os totais relacionados ao assunto. Com esta opção desmarcada, a resposta é calculada neste aparelho.</span>');
aip.querySelector('#amsgs').append(permission);
document.body.append(aib,aip);aip.addEventListener('close',()=>document.querySelector('#askbar')?.focus());
const say=(t,c)=>{let d=h('div',{className:c},t);amsgs.append(d);amsgs.scrollTop=1e9;return d};
async function ask(q){say(esc(q),'u');let w=say('…','b');w.innerHTML=await claude(q);amsgs.scrollTop=1e9}
aif.onsubmit=e=>{e.preventDefault();let q=aiq.value.trim();if(q){aiq.value='';ask(q)}};aip.querySelectorAll('.ac button').forEach(b=>b.onclick=()=>ask(b.textContent));

/* --- sino --- */
const bl=h('button',{id:'bl',title:'Notificações'},'🔔'),np=h('div',{id:'np'});$('.tb').append(bl);document.body.append(np);
bl.onclick=()=>{np.classList.toggle('show');if(np.classList.contains('show')){let L=NL();np.innerHTML=`<div class="ah"><b>Notificações</b><span><button id="nr">Marcar lidas</button> <button id="nb">Ativar no navegador</button></span></div>`+(L.length?L.slice(0,25).map(x=>`<div class="ni ${x.r?'':'new'}"><b>${esc(x.t)}</b><div>${esc(x.m)}</div><small>${new Date(x.ts).toLocaleString('pt-BR')}</small></div>`).join(''):'<div class="empty">Nenhum alerta ainda. Eles aparecem sozinhos conforme seus dados.</div>');nr.onclick=()=>{L.forEach(x=>x.r=1);localStorage[KEY]=JSON.stringify(db);bell();bl.click();bl.click()};nb.onclick=async()=>{if(!window.Notification)return toast('Seu navegador não suporta notificações.');let p=await Notification.requestPermission();toast(p==='granted'?'Alertas do navegador ativados ✓':'Permissão negada.')}}};
document.addEventListener('mousedown',e=>{if(!e.target.closest('#np,#bl'))np.classList.remove('show')});

/* --- IA que aprende categorias + duplicidade ao digitar --- */
document.addEventListener('focusout',e=>{if(e.target.id!=='xD'||!window.xC)return;let w=nrm(e.target.value).split(/\s+/).filter(s=>s.length>3),sc={};if(xC.value!==xC.options[0].value||!w.length)return;db.transactions.forEach(x=>{if(w.some(s=>nrm(x.desc).includes(s))&&[...xC.options].some(o=>o.value===x.cat))sc[x.cat]=(sc[x.cat]||0)+1});let b=Object.entries(sc).sort((a,c)=>c[1]-a[1])[0];if(b)xC.value=b[0]});

/* --- orçamento sugerido e regra 50/30/20 --- */
window.suggestBudgets=()=>{let ks=[1,2,3].map(i=>ym(new Date(),-i)),o={};db.transactions.filter(x=>x.type==='expense'&&ks.includes(x.date?.slice(0,7))).forEach(x=>o[x.cat]=(o[x.cat]||0)+x.amount);let n=0;Object.entries(o).forEach(([c,v])=>{if(!db.budgets.some(b=>b.cat===c)){db.budgets.push({id:Date.now()+n++,cat:c,limit:Math.ceil(v/3*1.05/10)*10})}});save();toast(n?n+' orçamento(s) sugerido(s) pela média dos últimos 3 meses.':'Sem histórico novo para sugerir. Lance despesas de meses anteriores.')};
window.apply503020=()=>{let s=sal();if(!(s.income>0))return alert('Informe seu salário primeiro.');if(SG.some(g=>s[g.k].length))return alert('Seu plano já tem itens. Remova-os antes de aplicar a regra.');SG.forEach(g=>s[g.k].push({id:Date.now()+Math.random(),name:'Regra sugerida ('+g.r+'%)',amount:Math.round(s.income*g.r)/100}));save();toast('Plano aplicado com a distribuição de referência.')};
$('#budgets .toolbar').append(h('button',{className:'btn',onclick:suggestBudgets},'✦ Sugerir com IA'));
$('#salary .heroactions').append(h('button',{className:'btn dark',onclick:apply503020},'✦ Aplicar 50/30/20'));

/* --- exportar Excel / PDF + chave da IA --- */
window.exportXLS=()=>{let r=db.transactions.map(x=>`<tr><td>${esc(x.date)}</td><td>${esc(x.desc)}</td><td>${esc(x.cat)}</td><td>${x.type==='income'?'Receita':'Despesa'}</td><td>${String(x.amount).replace('.',',')}</td><td>${esc(x.status==='pending'?'Pendente':'Pago')}</td><td>${esc(x.acct||'')}</td></tr>`).join('');download('investment.xls','<html><meta charset="utf-8"><table><tr><th>Data</th><th>Descrição</th><th>Categoria</th><th>Tipo</th><th>Valor</th><th>Status</th><th>Conta</th></tr>'+r+'</table></html>','application/vnd.ms-excel')};
const rb=$('#reports .card:last-child .sectiontitle');rb.append(h('span',{},' <button class="btn" onclick="exportXLS()">⇩ Excel</button> <button class="btn" onclick="print()">🖨 PDF</button>'));
$('#settings').append(h('div',{className:'card',style:'margin-top:16px'},`<div class="sectiontitle"><h3>Assistente com Claude (opcional)</h3></div><p class="sub">Com a sua conta, o assistente responde qualquer pergunta usando o Claude pelo servidor deste site (com sua autorização, são enviados a pergunta e os totais relacionados ao assunto; veja a Política de Privacidade). Sem login, ou se a IA do site estiver indisponível, ele responde com análise local dos seus dados. Opcional: se o site não tiver a IA configurada, cole abaixo a sua chave da API Anthropic (fica salva só neste navegador; use apenas em computador seu).</p><div class="field"><input id="aik" type="password" placeholder="sk-ant-…" value="${esc(LS.inv_aikey||'')}"></div><div style="margin-top:12px"><button class="btn primary" onclick="localStorage.inv_aikey=aik.value.trim();toast('Chave salva.')">Salvar chave</button> <button class="btn" onclick="localStorage.removeItem('inv_aikey');aik.value='';toast('Chave removida.')">Remover</button></div>`));

/* --- hooks --- */
const _r=renderAll;window.renderAll=()=>{_r();try{scan();let F=forecast(),p=$('#fcast');if(!p&&$('#pro')){p=h('div',{id:'fcast',className:'tip'});$('#pro').after(p)}if(p)p.innerHTML=`<b>✦ Previsão de fechamento (${mlabel(month())})</b><p>Despesas previstas: <b>${brl(F.proj)}</b> · Receitas: ${brl(F.inc)} · Resultado: <b class="${F.left<0?'negative':'positive'}">${brl(F.left)}</b>${F.cur?' · projeção pelo ritmo diário atual':''}</p>`}catch(e){console.error(e)}};
setInterval(scan,3e5);
})();



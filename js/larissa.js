/* ===== MODO SIMPLES + LARISSA ===== */
(()=>{
const $=s=>document.querySelector(s),LS=localStorage,R=document.documentElement,mob=()=>R.classList.contains('mob');
const NM={dashboard:['Início','Seu dinheiro em resumo.'],transactions:['Gastos e ganhos','Anote o que entra e o que sai.'],budgets:['Limites de gastos','Defina quanto quer gastar em cada coisa.'],goals:['Meus sonhos','Guarde dinheiro para o que você quer conquistar.'],investments:['Dinheiro rendendo','Onde seu dinheiro está guardado e rendendo.'],salary:['Meu salário','Divida o que você recebe.'],reports:['Resumo e relatórios','Veja para onde foi seu dinheiro.'],tools:['Ferramentas','Simuladores e contas.'],settings:['Ajustes','Seu nome, backup e segurança.']};
const _g=go;window.go=id=>{_g(id);let n=NM[id];if(n){pagetitle.textContent=n[0];pagesub.textContent=n[1]}};
document.querySelectorAll('.nav button[data-page]').forEach(b=>{let n=NM[b.dataset.page];if(n)b.querySelector('span').textContent=n[0]});
const RN={'＋ Nova receita':'＋ Entrou dinheiro','－ Nova despesa':'－ Saiu dinheiro','＋ Receita':'＋ Entrou','－ Despesa':'－ Saiu','＋ Definir orçamento':'＋ Definir limite','＋ Nova meta':'＋ Novo sonho','＋ Registrar investimento':'＋ Anotar investimento','＄ Informar meu salário':'＄ Quanto eu ganho'};
document.querySelectorAll('.btn').forEach(b=>{let t=b.textContent.trim();if(RN[t])b.textContent=RN[t]});
document.querySelectorAll('#bnav [data-p],#more [data-p]').forEach(b=>{let n=NM[b.dataset.p],t={transactions:'Gastos',budgets:'Limites',goals:'Sonhos',investments:'Rendendo',reports:'Resumo'}[b.dataset.p];if(t)b.lastChild.textContent=t});
const hd=$('.ah b');if(hd)hd.innerHTML='<span class="lav"></span> Larissa · sua assistente';
const md=document.createElement('button');md.id='md';md.title='Troca entre modo simples e completo';$('.tb').append(md);
const mode=v=>{R.classList.toggle('adv',v);LS.inv_adv=v?1:'';md.textContent=v?'Modo: completo':'Modo: simples'};md.onclick=()=>mode(!R.classList.contains('adv'));mode(!!LS.inv_adv);
const help=document.createElement('button');help.textContent='Larissa?';help.textContent='Guia da Larissa';help.onclick=()=>start();$('.tb').append(help);

const lg=$('.logo img').src,LAR='assets/larissa-a-v2.webp',LW='assets/larissa-b-v2.webp',LP='assets/larissa-c-v2.webp',LT='assets/larissa-d-v2.webp';
/* POSES da Larissa por tópico: [centroX, centroY, zoom, espelhar, inclinação, movimento, imagem]. Imagens: LAR=neutra, LW=acenando, LP=apontando, LT=joinha. Para nova pose, crie outra constante e use como 7º item */
const POSES=[[.46,.50,1,0,0,'sway',LW],[.52,.41,1.15,0,3,'bob'],[.44,.50,1,0,0,'nod',LP],[.56,.30,1.70,0,-5,'sway'],[.50,.50,1,0,0,'hop',LT],[.50,.46,1.10,0,0,'bob'],[.60,.30,1.90,1,3,'nod'],[.52,.44,1.12,0,-3,'sway'],[.44,.50,1.04,0,-2,'sway',LP],[.50,.46,1.12,0,-3,'nod',LW],[.58,.22,1.45,1,2,'bob'],[.50,.50,1,0,0,'hop',LT]];
const pose=k=>{let [,,,,,a,u]=POSES[k]||POSES[0];return`<div class="lar ${a}"><i style="background-image:url(${u||LAR})"></i></div>`};
document.querySelectorAll('.lav').forEach(e=>e.style.backgroundImage='url('+LAR+')');
const back=document.createElement('div'),box=document.createElement('div');back.id='cback';box.id='cela';document.body.append(back,box);
const S=[['','','big'],['dashboard',0,'Este é o <b>Início</b>: o resumo do seu dinheiro. Aqui você vê quanto tem, quanto <b>entrou</b> e quanto <b>saiu</b> neste mês.'],['transactions',0,'Em <b>Gastos e ganhos</b> você anota tudo. Toque em <b>"Entrou dinheiro"</b> ou <b>"Saiu dinheiro"</b>. Dá para repetir todo mês (aluguel) ou dividir compras em parcelas.'],['budgets',0,'Em <b>Limites</b> você diz quanto quer gastar em cada coisa, como mercado ou lazer. Eu aviso quando você estiver chegando perto. O botão <b>"Sugerir com IA"</b> faz tudo sozinho.'],['goals',0,'Em <b>Meus sonhos</b> você cria metas: uma viagem, um celular, uma reserva. Vá guardando e veja a barrinha encher. 🎯'],['investments',0,'Em <b>Dinheiro rendendo</b> você anota onde seu dinheiro está investido e vê se está ganhando.'],['salary',0,'Em <b>Meu salário</b> você divide o que recebe: contas fixas, dia a dia, lazer e investir. O botão <b>50/30/20</b> monta um plano pronto.'],['reports',0,'Em <b>Resumo</b> você vê os gráficos e baixa tudo em <b>Excel ou PDF</b>.'],['dashboard','#md','Este botão troca entre o <b>modo simples</b> e o <b>completo</b>, que tem simuladores e mais detalhes. Comece pelo simples! 😉'],['dashboard','#bl','O sininho 🔔 mostra meus avisos: contas para pagar e gastos altos. E no botão <b>✦</b> você me pergunta qualquer coisa sobre seu dinheiro.'],['settings',0,'Em <b>Ajustes</b> ficam seu nome, o backup e a importação de extratos do banco.'],['dashboard','','end']];
let i=0,hl=null,tt;
const target=(p,sel)=>sel?$(sel):mob()?($('#bnav [data-p="'+p+'"]')||$('#bMore')):$('.nav button[data-page="'+p+'"]');
/* --- holofote: desfoca tudo e destaca só a(s) função(ões) do passo --- */
const EX={1:['#dashboard .grid.stats'],2:['#transactions .toolbar'],3:['#budgets .toolbar'],4:['#goals .toolbar'],5:['#investments .hero'],6:['#salary .heroactions'],7:['#reports .card:last-child .sectiontitle'],9:['#aib'],10:['#settings .card:nth-child(2)']};
const spot=document.createElement('div'),rings=document.createElement('div');spot.id='spot';rings.id='srings';document.body.append(spot,rings);
let cur=-1,tmr=[];
const rr=(x,y,w,h,r)=>`M${x+r} ${y}H${x+w-r}A${r} ${r} 0 0 1 ${x+w} ${y+r}V${y+h-r}A${r} ${r} 0 0 1 ${x+w-r} ${y+h}H${x+r}A${r} ${r} 0 0 1 ${x} ${y+h-r}V${y+r}A${r} ${r} 0 0 1 ${x+r} ${y}Z`;
function place(k){/* celular: se o destaque está na metade de baixo, o cartão vai para o topo; senão fica embaixo */
if(!mob()||box.classList.contains('big'))return box.classList.remove('up');
let ex=(EX[k]||[]).map(q=>$(q)).filter(e=>e&&e.getClientRects().length),s=S[k],m=ex.length?ex:[s[1]?$(s[1]):target(s[0],0)].filter(e=>e&&e.getClientRects().length);
if(!m.length)return;let rs=m.map(e=>e.getBoundingClientRect()),top=Math.min(...rs.map(r=>r.top)),bot=Math.max(...rs.map(r=>r.bottom)),cy=(top+bot)/2;
box.classList.toggle('up',cy>innerHeight*.5);
let nb=$('#bnav'),h=box.offsetHeight,t=box.classList.contains('up');
let cTop=t?8:(nb?nb.getBoundingClientRect().top:innerHeight-80)-8-h,cBot=cTop+h;
if(t&&top<cBot+10)scrollBy(0,top-cBot-10);else if(!t&&bot>cTop-10)scrollBy(0,bot-cTop+10)}
function spotDraw(k,sc){let s=S[k],els=[s[1]?$(s[1]):target(s[0],0),...(EX[k]||[]).map(q=>$(q))].filter(e=>e&&e.getClientRects().length);if(!els.length)return spotOff();
if(sc)els.forEach(e=>e.scrollIntoView({block:'nearest',inline:'nearest'}));
let W=innerWidth,H=innerHeight,pad=7,d=`M0 0H${W}V${H}H0Z`,rs=els.map(e=>{let r=e.getBoundingClientRect(),x=Math.max(4,r.left-pad),y=Math.max(4,r.top-pad),w=Math.min(W-4,r.right+pad)-x,h=Math.min(H-4,r.bottom+pad)-y;return[x,y,Math.max(w,12),Math.max(h,12)]});
rs.forEach(([x,y,w,h])=>d+=rr(x,y,w,h,Math.min(14,w/2,h/2)));
spot.style.clipPath=`path(evenodd,'${d}')`;spot.classList.add('on');
while(rings.children.length>rs.length)rings.lastChild.remove();while(rings.children.length<rs.length){let r=document.createElement('div');r.className='sring';r.innerHTML='<b>AQUI</b>';rings.append(r)}
[...rings.children].forEach((r,j)=>{let [x,y,w,h]=rs[j];r.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`;r.classList.toggle('dn',y<36);r.querySelector('b').style.display=j?'none':''})}
function spotOn(k){cur=k;spotDraw(k,1);place(k);spotDraw(k);tmr.push(setTimeout(()=>cur===k&&spotDraw(k),700))}
function spotOff(){cur=-1;tmr.forEach(clearTimeout);tmr=[];spot.classList.remove('on');rings.innerHTML=''}
addEventListener('resize',()=>{cur>=0&&spotDraw(cur)});addEventListener('scroll',()=>{cur>=0&&spotDraw(cur)},true);
function show(){spotOff();let s=S[i],big=s[2]==='big'||s[2]==='end',nm=(window.CU&&CU.name||'').split(' ')[0];
if(s[0])go(s[0]);box.classList.toggle('big',big);back.classList.toggle('show',big);
let txt=s[2]==='big'?`Oi${nm?', <b>'+esc(nm)+'</b>':''}! Eu sou a <b>Larissa</b>, sua assistente. 💚 Vou te mostrar o site em 1 minutinho, bem fácil. Vamos?`:s[2]==='end'?'Prontinho! Agora é só começar: anote sua <b>primeira entrada de dinheiro</b>. Se precisar de mim, toque em <b>"Larissa?"</b> no topo. Você vai se dar bem! 🚀':s[2];
box.innerHTML=pose(i)+`<div class="bub"><b class="nm">LARISSA · ASSISTENTE</b><p></p><div class="cb"><span class="cnt">${i+1}/${S.length}</span><span class="dots">${S.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('')}</span><span>${i?'<button class="btn" id="cP">Voltar</button> ':'<button class="btn" id="cX">Pular</button> '}<button class="btn primary" id="cN">${i===0?'Começar':i===S.length-1?'Concluir':'Próximo'}</button></span></div></div>`;
box.classList.add('show');let p=box.querySelector('p');p.innerHTML=txt;
let kk=i;setTimeout(()=>{if(kk===i&&!big&&box.classList.contains('show'))spotOn(kk)},350);
$('#cN').onclick=()=>{i<S.length-1?(i++,show()):end()};$('#cP')&&($('#cP').onclick=()=>{i--;show()});$('#cX')&&($('#cX').onclick=end)}
function end(){spotOff();box.classList.remove('show');back.classList.remove('show');if(window.CU){LS['inv_cela_'+CU.id]=1;if(!db.tourSeen){db.tourSeen=1;save()}}go('dashboard')}
function start(){i=0;show()}
let iv=setInterval(()=>{if(window.CU&&!$('#auth')){clearInterval(iv);const k='inv_cela_'+CU.id;/* o aviso de "já viu" fica na conta (nuvem) e neste aparelho; é marcado assim que o tutorial abre */if(LS[k]&&!db.tourSeen){db.tourSeen=1;save()}if(!LS[k]&&!db.tourSeen){LS[k]=1;db.tourSeen=1;save();setTimeout(start,900)}}},400);
})();

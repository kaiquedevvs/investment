(() => {
  const normalize = value => String(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const cents = value => Math.round((Number(value)||0)*100);
  window.larissaFacts = question => {
    const q=normalize(question);
    if(!/\b(devo|devendo|dividas?|devidas?|a pagar|contas pendentes|pendencias|saldo|receitas?|despesas?|metas?|investimentos?|orcamento|limites?)\b/.test(q))return null;
    if(/^(?:larissa[, ]+)?(?:coloque|coloca|adicione|adiciona|registre|registra|lance|lanca|crie|cria)\b/.test(q))return null;
    if(!window.CU)return 'Entre na sua conta para consultar os dados.';
    const tx=db.transactions||[];
    const sum=rows=>rows.reduce((n,x)=>n+cents(x.amount),0)/100;
    const pending=tx.filter(x=>x.type==='expense'&&x.status==='pending');
    if(/\b(devo|devendo|dividas?|devidas?|a pagar|contas pendentes|pendencias)\b/.test(q)){
      const period=/este mes|nesse mes|neste mes/.test(q)?month():null;
      const rows=pending.filter(x=>!period||x.date?.slice(0,7)===period);
      if(!rows.length)return 'Não encontrei despesas pendentes '+(period?'neste mês.':'na sua conta.');
      return 'Você tem <b>'+brl(sum(rows))+'</b> em contas a pagar'+(period?' neste mês':' no total')+'.<br>'+rows.map(x=>esc(x.desc||'Conta')+' · '+brl(cents(x.amount)/100)+(x.date?' · '+esc(x.date.split('-').reverse().join('/')):'')).join('<br>');
    }
    if(/\bsaldo\b/.test(q))return 'Seu saldo realizado é <b>'+brl(totals().balance)+'</b>.';
    if(/\bmetas?\b/.test(q))return db.goals.length?db.goals.map(x=>esc(x.name)+' · '+brl(x.saved)+' de '+brl(x.target)).join('<br>'):'Você ainda não tem metas.';
    if(/\binvestimentos?\b/.test(q))return 'Valor atual dos investimentos: <b>'+brl(sum(db.investments.map(x=>({amount:x.current}))))+'</b>.';
    if(/\b(orcamento|limites?)\b/.test(q))return db.budgets.length?db.budgets.map(x=>esc(x.cat)+' · '+brl(x.limit)).join('<br>'):'Você ainda não definiu limites.';
    const period=/passado|anterior/.test(q)?ym(new Date(month()+'-15T12:00'),-1):month();
    const rows=tx.filter(x=>x.date?.slice(0,7)===period);
    const t=totals(rows);
    return 'Em '+esc(period.split('-').reverse().join('/'))+', suas receitas somam '+brl(t.income)+' e as despesas realizadas '+brl(t.expense)+'.';
  };
})();

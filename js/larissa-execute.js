(() => {
  window.larissaExecute = async action => {
    if(!window.CU) return 'Entre na sua conta antes de alterar os dados.';
    if(!action || !['transaction','goal','budget'].includes(action.kind)) return 'Não consigo executar esse tipo de ação. Nenhum registro foi alterado.';
    if(typeof action.amount!=='number'||!Number.isFinite(action.amount)||action.amount<=0||action.amount>100000000)
      return 'Preciso de um valor positivo válido. Nenhum registro foi alterado.';
    if(typeof action.description!=='string'||!action.description.trim()||action.description.length>160)
      return 'Preciso de um nome de até 160 caracteres para o registro.';
    const amount=Math.round(action.amount*100)/100;
    if(amount<=0)return 'O valor mínimo é R$ 0,01.';
    const name=action.description.trim();
    let collection, entry, summary;
    const id=Math.max(Date.now(),...['transactions','goals','budgets'].flatMap(key=>(db[key]||[]).map(row=>Number(row.id)||0)))+1;
    if(action.kind==='transaction') {
      if(!['expense','income'].includes(action.type)||typeof action.pending!=='boolean')return 'Informe se é receita, despesa paga ou dívida pendente.';
      const date=action.date||todayISO();
      if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)
        return 'A data não é válida. Nenhum registro foi alterado.';
      collection='transactions';
      entry={id,desc:name,amount,date,type:action.type,status:action.pending?'pending':'paid',cat:action.pending?'Contas':'Outros',pay:'Outro'};
      summary=(action.type==='income'?'Receita':'Despesa')+' · '+(action.pending?'Pendente':'Realizada')+'\n'+name+' · '+brl(amount)+'\nData: '+date.split('-').reverse().join('/')+'\nCategoria: '+entry.cat;
    } else if(action.kind==='goal') {
      collection='goals';entry={id,name,target:amount,saved:0,date:''};
      summary='Nova meta · '+name+'\nObjetivo: '+brl(amount)+'\nValor guardado: R$ 0,00';
    } else {
      if(!catsOut.includes(name))return 'Escolha uma categoria existente para o limite: '+catsOut.map(esc).join(', ')+'.';
      if(db.budgets.some(item=>item.cat===name))return 'Essa categoria já tem um limite. Edite-o em Limites de gastos.';
      collection='budgets';entry={id,cat:name,limit:amount};
      summary='Novo limite mensal · '+name+'\n'+brl(amount);
    }
    const account=KEY,user=CU.id;
    if(!await siteConfirm(summary+'\n\nConfirma este registro?'))return 'Registro cancelado.';
    if(KEY!==account||window.CU?.id!==user)return 'A conta mudou. Envie o pedido novamente.';
    if(collection==='budgets'&&db.budgets.some(item=>item.cat===name))return 'O limite foi criado enquanto você confirmava. Confira Limites de gastos.';
    const oldData=JSON.stringify(db),oldSaved=localStorage.getItem(KEY);
    db[collection].unshift(entry);
    try {save()}
    catch {
      db=JSON.parse(oldData);
      try {if(oldSaved===null)localStorage.removeItem(KEY);else localStorage.setItem(KEY,oldSaved);renderAll()}catch{}
      return 'Não consegui salvar. Confira os registros antes de tentar novamente.';
    }
    return 'Registrei '+esc(name)+' · '+brl(amount)+'. Os indicadores foram atualizados. '+(entry.status==='pending'?'A conta está pendente e aparece em Contas a pagar.':'');
  };
})();

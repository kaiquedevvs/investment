(() => {
  const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  window.larissaAction = async message => {
    const text = normalize(message);
    if (!/^(?:larissa[, ]+)?(?:coloque|coloca|adicione|adiciona|registre|registra|lance|lanca|crie|cria)\b/.test(text)) return null;
    if (!window.CU) return 'Entre na sua conta para registrar movimentações.';
    if (/\d+\.\d{1,2}(?!\d)/.test(text)) return 'Use vírgula para os centavos, por exemplo 300,50.';
    const kinds = [...text.matchAll(/\b(divida|despesa|receita)\b/g)];
    if(kinds.length === 0 && window.larissaFree?.ready)return null;
    if (kinds.length !== 1) return 'Posso registrar uma dívida, despesa ou receita por vez. Exemplo: coloque uma dívida de 300.';
    const numbers = [...text.matchAll(/\d+(?:\.\d{3})*(?:,\d{1,2})?|\d+\.\d{1,2}/g)];
    if (numbers.length !== 1 || /\b(amanha|ontem|dia|mes|parcel|semana|vencimento)\b/.test(text)) {
      return 'Para registrar, envie um valor e uma descrição, sem datas ou parcelas. Exemplo: registre uma despesa de 45,90 no mercado. Vou usar a data de hoje.';
    }
    const amount = Number(numbers[0][0].replace(/\./g, '').replace(',', '.'));
    if (!Number.isFinite(amount) || amount <= 0 || amount > 100000000) return 'Informe um valor positivo de até R$ 100 milhões, usando vírgula nos centavos.';
    const kind = kinds[0][1];
    const description = message.slice(numbers[0].index + numbers[0][0].length).replace(/^\s*(?:reais|r\$)?\s*(?:no|na|com|para|de)?\s*/i,'').trim();
    const entry = {
      id: Math.max(Date.now(), ...db.transactions.map(row => Number(row.id) || 0)) + 1,
      desc: description || ({divida:'Dívida',despesa:'Despesa',receita:'Receita'}[kind]),
      amount, type:kind === 'receita' ? 'income' : 'expense',
      status:kind === 'divida' ? 'pending' : 'paid',
      date:todayISO(), cat:kind === 'divida' ? 'Contas' : 'Outros', pay:'Outro'
    };
    const account = KEY;
    const user = CU.id;
    const accepted = await siteConfirm(
      'Registrar '+entry.desc+' de '+brl(amount)+' em '+entry.date.split('-').reverse().join('/')+'?\n'+
      (kind === 'divida' ? 'Conta a pagar, com vencimento hoje. O saldo só diminui quando for marcada como paga.' : 'Movimentação já realizada.')+
      '\nCategoria: '+entry.cat+'.'
    );
    if (!accepted) return 'Registro cancelado.';
    if (KEY !== account || window.CU?.id !== user) return 'A conta mudou. Envie o pedido novamente.';
    db.transactions.unshift(entry);
    try { save(); }
    catch {
      db.transactions = db.transactions.filter(row => row.id !== entry.id);
      return 'Não consegui concluir o salvamento. Confira seus registros antes de tentar novamente.';
    }
    return 'Registrei '+esc(entry.desc)+' de '+brl(amount)+'. '+(kind === 'divida' ? 'Veja em Contas a pagar e nas previsões.' : 'Os totais e gráficos foram atualizados.')+' Você pode editar o lançamento em Gastos e ganhos.';
  };
})();

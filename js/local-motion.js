(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const paths = {
    home:'M3 10 12 2 21 10V21H15V14H9V21H3Z',
    transfer:'M3 7H21L16 2M21 17H3L8 22',
    wallet:'M20 7V4L5 6Q3 6 3 9V18Q3 20 5 20H21V9H4M21 13H16V16H21',
    motorcycle:'M8.5 16.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M22.5 16.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M19 16.5 14.5 4H11M2 9H7L9 10 13 8H16L11.5 16.5H5L9 10M16 8H19',
    growth:'M3 4V21H22M6 15L11 10 14 13 21 5M15 5H21V11',
    report:'M4 3H16L20 7V21H4ZM8 17V14M12 17V9M16 17V12',
    wrench:'M21 5A6 6 0 0 1 14 13L6 21A2.2 2.2 0 0 1 3 18L11 10A6 6 0 0 1 19 3L15 7 17 9Z',
    sliders:'M3 5H8M12 5H21M3 12H13M17 12H21M3 19H6M10 19H21M8 3H12V7H8ZM13 10H17V14H13ZM6 17H10V21H6Z',
    statement:'M5 2H19V22L15.5 20 12 22 8.5 20 5 22ZM9 7H15M9 11H15M9 15H12',
    add:'M12 4V20M4 12H20', minus:'M4 12H20',
    expense:'M5 19 19 5M8 5H19V16', income:'M19 5 5 19M5 8V19H16',
    eye:'M1 12Q12-4 23 12Q12 28 1 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12',
    hidden:'M3 3 21 21M3.5 8.5 1 12Q7 21 14 19M9 5Q17 3 23 12L20 15',
    bell:'M4 17Q6 14 6 9A6 6 0 0 1 18 9Q18 14 20 17ZM10 21Q12 23 14 21M12 1V3',
    sun:'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 1V4M12 20V23M1 12H4M20 12H23M4 4L6 6M18 18L20 20M4 20L6 18M18 6L20 4',
    moon:'M20 15A9 9 0 1 1 9 3Q6 16 20 15Z',
    menu:'M3 5H21M3 12H21M3 19H21', back:'M15 4 7 12 15 20', next:'M9 4 17 12 9 20',
    close:'M5 5 19 19M19 5 5 19', check:'M3 12 9 18 21 5',
    exit:'M11 3H3V21H11M9 12H22L17 7M22 12 17 17',
    cash:'M2 5H22V19H2ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12M5 12H5.1M19 12H19.1',
    edit:'M3 21 4 16 17 3 21 7 8 20ZM14 6 18 10',
    calendar:'M3 5H21V21H3ZM3 10H21M8 2V7M16 2V7M8 15H11',
    sparkle:'M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9Z'
  };
  const symbols = {
    '⌂':'home','⇄':'transfer','▤':'wallet','◎':'motorcycle','◈':'growth','▥':'report','⚙':'sliders',
    '✦':'sparkle','＄':'cash','＋':'add','+':'add','－':'minus','⇩':'statement','☰':'menu',
    '👁':'eye','◉':'eye','🙈':'hidden','☀':'sun','☾':'moon','🔔':'bell','▦':'calendar',
    '‹':'back','›':'next','×':'close','✕':'close','⎋':'exit','✎':'edit','✓':'check','↗':'growth'
  };
  const pages = {dashboard:'home',transactions:'transfer',budgets:'wallet',goals:'motorcycle',
    investments:'growth',reports:'report',tools:'wrench',settings:'sliders',salary:'cash'};
  const selector = 'button,button i,.stat i,.sectiontitle i';
  function badge(char, owner) {
    const action = owner?.getAttribute('onclick') || '';
    let name = pages[owner?.dataset.page || owner?.dataset.p] || symbols[char];
    if (owner?.closest('.hm-qa')) {
      if (action.includes('expense')) name='expense';
      if (action.includes('income')) name='income';
    }
    if (action.includes('launchSalary')) name='income';
    const icon = document.createElement('span');
    icon.className = 'depth-icon';
    icon.dataset.icon = name;
    icon.setAttribute('aria-hidden','true');
    icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';
    return icon;
  }
  function decorate(element) {
    if (element.closest('.depth-icon')) return;
    for (const child of [...element.childNodes]) {
      if (child.nodeType !== Node.TEXT_NODE) continue;
      const text = child.textContent.replace(/️/g,'').trim();
      const mark = Object.keys(symbols).find(key => text === key || text.startsWith(key+' '));
      if (!mark) continue;
      const owner = element.closest('button');
      if (owner && owner.textContent.trim() === mark && !owner.getAttribute('aria-label')) {
        owner.setAttribute('aria-label', owner.title || ({'＋':'Adicionar','+':'Adicionar','‹':'Anterior','›':'Próximo','✕':'Fechar','×':'Fechar'}[mark] || mark));
      }
      child.replaceWith(badge(mark,owner), document.createTextNode(text.slice(mark.length) ? ' '+text.slice(mark.length).trimStart() : ''));
    }
  }
  function scan(root) {
    if (root.matches?.(selector)) decorate(root);
    root.querySelectorAll?.(selector).forEach(decorate);
  }
  scan(document);
  new MutationObserver(records => {
    for (const record of records) {
      if (record.target.matches?.(selector)) decorate(record.target);
      for (const node of record.addedNodes) if (node.nodeType === Node.ELEMENT_NODE) scan(node);
    }
  }).observe(document.body, {childList:true, subtree:true});

  let transitionId = 0;
  let leaving;
  const navigate = window.go;
  window.go = id => {
    const previous = document.querySelector('.page.active');
    const stamp = ++transitionId;
    leaving?.cancel();
    const commit = () => {
      if (stamp !== transitionId) return;
      navigate(id);
      if (id === 'salary') return;
      document.querySelector('.page.active')?.getAnimations()
        .filter(animation => animation.animationName === 'panelSlide').forEach(animation => animation.cancel());
      if (previous?.id !== id) {
        const behavior = motion.matches ? 'instant' : 'smooth';
        document.querySelector('.main')?.scrollTo({top:0,behavior});
        window.scrollTo({top:0,behavior});
      }
    };
    if (motion.matches || !previous || previous.id === id || id === 'salary') return commit();
    leaving = previous.animate([{opacity:1},{opacity:.5,transform:'translateY(-4px)'}],
      {duration:110,easing:'ease-in',fill:'forwards'});
    leaving.finished.then(() => { leaving.cancel(); commit(); }).catch(() => {});
  };
})();


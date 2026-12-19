(() => {
  const toolbar=document.querySelector('.top .tb');
  if(!toolbar)return;
  const month=document.createElement('div');
  month.className='mobile-month';
  const previous=toolbar.querySelector('#mp');
  const label=toolbar.querySelector('#mlb');
  const next=toolbar.querySelector('#mn');
  if(!previous||!label||!next)return;
  previous.before(month);
  month.append(previous,label,next);
  const more=document.createElement('details');
  more.className='mobile-tools';
  more.innerHTML='<summary aria-label="Mais controles"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></summary><div class="mobile-tools-list"></div>';
  toolbar.append(more);
  const list=more.querySelector('div');
  const controls=[
    ['#pv','Privacidade'],['#th','Alternar tema'],['#bl','Notificações']
  ];
  const guide=[...toolbar.querySelectorAll('button')].find(b=>b.textContent.includes('Guia da Larissa'));
  if(guide){guide.classList.add('mobile-extra');controls.push([null,'Guia da Larissa'])}
  for(const [selector,name] of controls){
    const button=document.createElement('button');
    button.type='button';button.textContent=name;
    button.onclick=()=>{more.open=false;(selector?document.querySelector(selector):guide)?.click()};
    list.append(button);
    if(selector)document.querySelector(selector)?.classList.add('mobile-extra');
  }
  document.addEventListener('click',event=>{if(!more.contains(event.target))more.open=false});
  document.addEventListener('keydown',event=>{if(event.key==='Escape')more.open=false});
})();

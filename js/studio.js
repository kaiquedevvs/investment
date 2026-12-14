/* A folded wire ring, projected from 3D around the Investment mark. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  function sculpture(host, portrait) {
    if (!host) return;
    const stage = document.createElement('div');
    stage.className = 'sculpture' + (portrait ? ' portrait' : '');
    stage.setAttribute('aria-hidden', 'true');
    const canvas = document.createElement('canvas');
    const emblem = document.createElement('img');
    emblem.src = portrait ? 'assets/larissa-b-v2.webp' : 'assets/logo-v2.webp';
    emblem.alt = '';
    stage.append(canvas, emblem);
    host.prepend(stage);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let frame, visible = false, size = 0, yaw = 0, pitch = 0, last = 0;
    const rings = Array.from({length: 76}, (_, i) => {
      const a = i * Math.PI / 38;
      return Array.from({length: 33}, (_, j) => {
        const b = j * Math.PI / 16, wave = .16 * Math.cos(3*a+b);
        const r = .71 + .13*Math.cos(b) + wave;
        return [r*Math.cos(a), r*Math.sin(a), .24*Math.sin(b)+.09*Math.sin(3*a)];
      });
    });
    function draw(now) {
      if (!visible || document.hidden) return;
      if (!reduced.matches) frame = requestAnimationFrame(draw);
      if (now-last < 32 && last) return;
      last = now;
      const s = stage.clientWidth;
      if (!s) return;
      if (s !== size) {
        size = s;
        const dpr = Math.min(devicePixelRatio, 2);
        canvas.width = canvas.height = Math.round(s*dpr);
        ctx.setTransform(dpr,0,0,dpr,0,0);
      }
      ctx.clearRect(0,0,s,s);
      const t = reduced.matches ? 0 : now*.00015;
      const tilt = .58 + pitch + .09*Math.sin(t), c = Math.cos(tilt), k = Math.sin(tilt);
      const u = Math.cos(t+yaw), v = Math.sin(t+yaw);
      rings.forEach((ring,i) => {
        ctx.beginPath();
        ring.forEach(([x,y,z],j) => {
          const a = x*u-y*v, b = x*v+y*u, depth = b*k+z*c;
          const scale = s*.47/(1-depth*.16);
          const px = s*.5+a*scale, py = s*.5+(b*c-z*k)*scale;
          if (j) ctx.lineTo(px,py); else ctx.moveTo(px,py);
        });
        ctx.strokeStyle = 'rgba(61,238,97,'+(.32+.32*(1+Math.cos(i*Math.PI/38+t))/2)+')';
        ctx.lineWidth = .95;
        ctx.stroke();
      });
    }
    function resume() { cancelAnimationFrame(frame);last=0;if(visible && !document.hidden) draw(performance.now()); }
    new IntersectionObserver(entries => {visible=entries[0].isIntersecting;resume()}).observe(stage);
    new ResizeObserver(resume).observe(stage);
    document.addEventListener('visibilitychange',resume);
    reduced.addEventListener('change',resume);
    stage.addEventListener('pointermove',e=>{
      if (!fine.matches || reduced.matches) return;
      const r=stage.getBoundingClientRect();
      yaw=((e.clientX-r.left)/r.width-.5)*.34;
      pitch=((e.clientY-r.top)/r.height-.5)*.28;
    });
    stage.addEventListener('pointerleave',()=>{yaw=pitch=0});
  }
  const $ = s=>document.querySelector(s);
  sculpture($('.auth-brand'),false);
  sculpture($('#ob .ob-art'),false);
  const dialog=$('#aip');
  if(dialog){
    const studio=document.createElement('aside');
    studio.className='lar-studio';
    studio.innerHTML='<div class="studio-title"><small>INVESTMENT</small><h2>Larissa<span>.</span></h2><p>Sua assistente financeira</p></div>';
    dialog.prepend(studio);
    sculpture(studio,true);
    const messages=$('#amsgs');
    const intro=messages?.firstElementChild;
    if(intro) intro.innerHTML='<strong>O que vamos analisar hoje?</strong><p>Escolha uma pergunta ou escreva a sua.</p>';
    const header=dialog.querySelector('.ah b');
    if(header) header.textContent='Conversa com Larissa';
  }
})();

/* INVESTMENT — service worker: deixa o site instalável e abrindo mesmo sem internet. */
const prefix='investment:'+self.registration.scope+':', V=prefix+'header34';
const SHELL = ['js/mobile-header.js?v=33','js/larissa-facts.js?v=30','js/larissa-actions.js?v=29','js/larissa-execute.js?v=29','js/larissa-free.js?v=29','js/larissa-worker.js','./','css/local-refine.css?v=34','js/site-dialog.js','js/local-motion.js?v=28','css/plus.css', 'index.html', 'css/styles.css', 'css/motion.css', 'css/mobile-fix.css', 'css/calm.css', 'css/pierre.css', 'css/brand.css', 'js/ob.js?v=31', 'js/feed.js', 'js/import.js?v=28', 'js/pdf-reader.js', 'css/import-review.css', 'css/public.css', 'js/public-focus.js', 'termos/', 'privacidade/', 'contato/', 'js/config.js', 'js/app.js?v=24', 'js/pro.js?v=24', 'js/ia.js?v=30', 'js/mobile.js?v=32', 'js/larissa.js?v=28', 'js/cloud.js', 'js/extras.js?v=24', 'js/apk.js', 'js/a11y.js', 'js/appshell.js', 'js/motion.js','js/studio.js',
  'manifest.webmanifest', 'assets/logo-v2.webp', 'assets/banner-v2.webp', 'assets/larissa-a-v2.webp', 'assets/larissa-b-v2.webp', 'assets/larissa-c-v2.webp', 'assets/larissa-d-v2.webp', 'assets/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => Promise.all(SHELL.map(u => c.add(new Request(u,{cache:"reload"})).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith(prefix) && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
const put = (r, res) => { if (res && res.ok) { const c = res.clone(); caches.open(V).then(ch => ch.put(r, c)); } return res; };
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  // só o próprio site; nunca guarda login, banco, IA, cotações nem funções
  if (r.method !== 'GET' || !u.href.startsWith(self.registration.scope) || u.pathname.startsWith('/api/') || u.pathname.includes('/downloads/') || u.pathname.includes('/.well-known/')) return;
  if (u.pathname.includes('/assets/')) {
    e.respondWith(lookup(r).then(m => m || fetch(r).then(res => put(r, res))));
  } else {
    e.respondWith(fetch(r,{cache:"reload"}).then(res => put(r, res)).catch(() => lookup(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? lookup('index.html') : Response.error()))));
  }
});


function lookup(r,opt){return caches.open(V).then(c=>c.match(r,opt))}

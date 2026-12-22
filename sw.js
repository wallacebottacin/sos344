/* SOS344 · service worker (funciona sem internet depois da primeira visita) */
const CACHE = 'sos344-__BUILD__';
const ASSETS = ['./', 'index.html', 'manifest.webmanifest', 'assets/css/app.css?v=__BUILD__', 'assets/js/app.js?v=__BUILD__', 'assets/js/listas.js?v=__BUILD__', 'assets/js/produtos.js?v=__BUILD__', 'assets/js/regras.js?v=__BUILD__', 'assets/js/retencao.js?v=__BUILD__', 'assets/js/ean.js?v=__BUILD__', 'assets/js/jogo.js?v=__BUILD__', 'assets/img/sos344.svg', 'assets/img/receituario_obrigatorio.png', 'assets/img/receituario_alerta.png', 'assets/img/receituario_outros.png', 'assets/img/generico_icon.png', 'assets/img/new_icon.png', 'assets/img/similar_icon.png', 'assets/fonts/inter-latin-400-normal.woff2', 'assets/fonts/inter-latin-600-normal.woff2', 'assets/fonts/instrument-serif-latin-400-normal.woff2',
  'assets/img/icon-192.png', 'assets/img/icon-32.png', 'assets/img/labcoral.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') { e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('index.html')))); return; }
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok && new URL(r.url).origin === location.origin) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; })));
});

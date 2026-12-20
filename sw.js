// Geimdev Simulator: deixa o jogo funcionando sem internet
const CACHE = 'geimdev-v2';
const FILES = ['./', './index.html', './manifest.json', './nunito-700.woff2', './nunito-900.woff2', './jersey-15.woff2', './icon-180.png', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('geimdev-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// rede primeiro no index (pra pegar atualizações), cache primeiro no resto
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const salvar = res => { if (res.ok) { const copia = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(r, copia))); } return res; };
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(salvar).catch(() => caches.match(r).then(m => m || caches.match('./index.html'))));
  } else {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(salvar)));
  }
});

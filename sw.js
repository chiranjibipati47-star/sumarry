// Fresh copy when online, last saved copy when offline.
const NAME = 'samury-14', SHELL = ['./', 'app.css', 'app.js', 'draw.js', 'manifest.webmanifest', 'fonts/hanken.woff2', 'fonts/antonio.woff2', 'fonts/caslon.woff2', 'fonts/patrick.woff2', 'data/library.json'];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(NAME); const now = u => new Request(u, { cache: 'reload' }); await c.addAll(SHELL.map(now));
  const { books } = await (await c.match('data/library.json')).json(); await c.addAll(books.map(b => now(`data/${b.id}.json`)));
  self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('samury-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const copy = r.clone(); caches.open(NAME).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});

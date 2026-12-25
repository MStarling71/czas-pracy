const V = 'czas-v1', FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('czas-v') && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (u.origin !== location.origin) return;
  /* plik lub tekst udostępniony z innej aplikacji (Android) */
  if (r.method === 'POST' && u.pathname.endsWith('/share')) {
    e.respondWith((async () => {
      const f = await r.formData(), c = await caches.open('czas-share'), file = f.get('file');
      if (file && file.size) await c.put('file', new Response(file));
      else await c.put('text', new Response(f.get('text') || ''));
      return Response.redirect('./?shared=1', 303);
    })());
    return;
  }
  if (r.method !== 'GET') return;
  e.respondWith(fetch(r).then(x => { if (x.ok) { const k = x.clone(); caches.open(V).then(c => c.put(r.mode === 'navigate' ? './' : r, k)); } return x; })
    .catch(() => caches.match(r.mode === 'navigate' ? './' : r)));
});

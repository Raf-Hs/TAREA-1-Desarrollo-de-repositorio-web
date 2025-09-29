// cache básico de app shell y respuestas del API
const CACHE = 'app-v1';
const APP_SHELL = ['/', '/index.html', '/manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(self.clients.claim());
});

// Estrategia:
// - /api/* -> network-first con fallback a cache
// - resto -> cache-first con actualización
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.pathname.startsWith('/api/')) {
    e.respondWith((async () => {
      try {
        const fresh = await fetch(e.request);
        const cache = await caches.open(CACHE);
        cache.put(e.request, fresh.clone());
        return fresh;
      } catch {
        const cached = await caches.match(e.request);
        return cached || new Response(JSON.stringify([]), { headers: { 'content-type': 'application/json' }});
      }
    })());
  } else if (e.request.method === 'GET') {
    e.respondWith((async () => {
      const cached = await caches.match(e.request);
      if (cached) return cached;
      try {
        const fresh = await fetch(e.request);
        const cache = await caches.open(CACHE);
        cache.put(e.request, fresh.clone());
        return fresh;
      } catch {
        return caches.match('/index.html');
      }
    })());
  }
});

// Notificación desde la página (no push): showNotification
self.addEventListener('message', e => {
  if (e.data?.type === 'notify') {
    const { title, body } = e.data;
    self.registration.showNotification(title || 'Notificación', { body: body || '' });
  }
});

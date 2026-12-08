// Service worker mínimo: red primero y, sin conexión, lo último guardado.
// La caché se nombra con la versión (?v=reglas-app) y las viejas se borran al activar:
// así nunca se sirve un manual de otra versión mientras haya red.
const VERSION = new URL(self.location.href).searchParams.get('v') || '0';
const CACHE = 'corte-limpio-' + VERSION;

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (ev) => {
  ev.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (ev) => {
  const req = ev.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  ev.respondWith((async () => {
    try {
      const res = await fetch(req);
      if (res.ok) { const c = await caches.open(CACHE); c.put(req, res.clone()); }
      return res;
    } catch {
      const guardada = await caches.match(req, { ignoreSearch: true });
      if (guardada) return guardada;
      throw new Error('Sin conexión y sin copia guardada: ' + req.url);
    }
  })());
});

// Service worker mínimo: red primero, caché como respaldo sin conexión.
const CACHE = 'tutor-virtual-v5'
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  ),
)
self.addEventListener('fetch', (e) => {
  const req = e.request
  // Las rutas /api (futuras) nunca se guardan en caché: pueden llevar datos del estudiante.
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin || new URL(req.url).pathname.includes('/api/')) return
  e.respondWith(
    fetch(req)
      .then((res) => {
        // Solo respuestas completas: los pedazos de audio (206) no se pueden guardar.
        const copy = res.clone()
        if (res.status === 200) caches.open(CACHE).then((c) => c.put(req, copy))
        return res
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./'))),
  )
})

const STATIC_CACHE = 'salud-mental-static-v8-mobile-focvs';
const STATIC_ASSETS = [
  '/manifest.webmanifest',
  '/styles.css',
  '/organization-v055.css',
  '/report-v056.css?v=20260909-4',
  '/blue-glasses-theme.css?v=20260930-1',
  '/recording-focus-v063.css?v=20261107-recovery-1',
  '/assets/blue-glasses.png',
  '/assets/focvs-metal.png',
  '/ice-metal-theme.css?v=20261204-recovery',
  '/brand-motion.js?v=20261110-2',
  '/icons/blue-glasses-192.png',
  '/icons/blue-glasses-512.png',
  '/icons/blue-glasses-apple-touch.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== STATIC_CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  // Las navegaciones y el HTML siempre pasan por la red: ninguna entrevista ni
  // estado clínico se guarda en la caché de instalación.
  if (request.mode === 'navigate' || request.destination === 'document') {
    event.respondWith(fetch(request));
    return;
  }

  if (!STATIC_ASSETS.includes(`${url.pathname}${url.search}`) && !STATIC_ASSETS.includes(url.pathname)) return;

  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request))
  );
});


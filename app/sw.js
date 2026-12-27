/* VERTIKA · abre la app al instante, también sin señal. La versión nueva se baja en segundo plano y se ve en la próxima apertura. */
const CAJA = 'vertika-app-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !/^\/app\/(index\.html)?$/.test(u.pathname)) return;
  const red = fetch('/app/', { cache: 'no-cache' }).then(async r => { if (r.ok) await (await caches.open(CAJA)).put('/app/', r.clone()); return r; });
  e.waitUntil(red.catch(() => {}));
  e.respondWith(caches.open(CAJA).then(c => c.match('/app/')).then(g => g || red));
});

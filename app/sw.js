/* VERTIKA · abre la app al instante, también sin señal. La versión nueva se baja en segundo plano y se ve en la próxima apertura.
   Al subir un cambio importante, sube el número de CAJA: la app abierta se recarga sola con la versión nueva. */
const CAJA = 'vertika-app-3';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  const viejas = (await caches.keys()).filter(k => k.startsWith('vertika-app-') && k !== CAJA);
  await Promise.all(viejas.map(k => caches.delete(k)));
  await self.clients.claim();
  if (viejas.length) for (const c of await self.clients.matchAll({ type: 'window' })) if (/^\/app\/(index\.html)?$/.test(new URL(c.url).pathname)) c.navigate(c.url).catch(() => {});
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !/^\/app\/(index\.html)?$/.test(u.pathname)) return;
  const red = fetch('/app/', { cache: 'no-cache' }).then(async r => { if (r.ok) await (await caches.open(CAJA)).put('/app/', r.clone()); return r; });
  e.waitUntil(red.catch(() => {}));
  e.respondWith(caches.open(CAJA).then(c => c.match('/app/')).then(g => g || red));
});

/* VERTIKA · service worker de avisos
   Recibe los avisos de Firebase, los muestra con botones y ejecuta Tomar / Tarea completada sin abrir la app. */

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

/* La app guarda aquí la URL de la API, la clave y el nombre de la persona */
async function leerConfig() {
  try {
    const c = await caches.open('vk-config');
    const r = await c.match('config');
    return r ? r.json() : null;
  } catch (e) { return null; }
}
self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.tipo === 'config') {
    e.waitUntil(caches.open('vk-config').then(c => c.put('config', new Response(JSON.stringify(d.config), { headers: { 'Content-Type': 'application/json' } }))));
  }
  if (d.tipo === 'prueba') e.waitUntil(mostrarNuevo(d.trabajo));
});

function mostrarNuevo(t) {
  return self.registration.showNotification((t.recordatorio ? 'Sigue sin tomar · ' : 'Nuevo trabajo · ') + (t.id || ''), {
    body: (t.titulo || '') + '\n' + [t.lugar, t.plazo ? 'Plazo ' + t.plazo : ''].filter(Boolean).join(' · '),
    icon: 'icon-192.png',
    badge: 'badge-96.png',
    tag: 'trabajo-' + t.id,
    renotify: true,
    requireInteraction: true,
    vibrate: [400, 150, 400, 150, 700],
    data: t,
    actions: [
      { action: 'tomar', title: 'Tomar trabajo' },
      { action: 'info', title: 'Más información' },
      { action: 'completar', title: 'Tarea completada' }
    ]
  });
}

function mostrarSimple(titulo, cuerpo, tag) {
  return self.registration.showNotification(titulo, { body: cuerpo || '', icon: 'icon-192.png', badge: 'badge-96.png', tag: tag, renotify: false, silent: true });
}

self.addEventListener('push', e => {
  let j = {};
  try { j = e.data ? e.data.json() : {}; } catch (err) { j = {}; }
  const t = j.data || j;
  if (t.tipo === 'resuelto') {
    e.waitUntil((async () => {
      const abiertas = await self.registration.getNotifications({ tag: 'trabajo-' + t.id });
      abiertas.forEach(n => n.close());
      await mostrarSimple(t.titulo || (t.id + ' resuelto'), t.texto, 'trabajo-' + t.id);
      avisarPaginas({ tipo: 'refrescar' });
    })());
    return;
  }
  e.waitUntil(mostrarNuevo(t).then(() => avisarPaginas({ tipo: 'refrescar' })));
});

async function avisarPaginas(msg) {
  const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  cs.forEach(c => c.postMessage(msg));
}

async function abrirApp(accion, id) {
  const url = new URL('./?accion=' + accion + '&id=' + encodeURIComponent(id || ''), self.registration.scope).href;
  const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  for (const c of cs) {
    if (c.url.startsWith(self.registration.scope)) { c.postMessage({ tipo: 'accion', accion, id }); return c.focus(); }
  }
  return self.clients.openWindow(url);
}

self.addEventListener('notificationclick', e => {
  const t = e.notification.data || {};
  const accion = e.action || 'info';
  e.notification.close();
  if (!t.id) return e.waitUntil(abrirApp('info', ''));
  if (accion === 'tomar' || accion === 'completar') {
    e.waitUntil((async () => {
      const cfg = await leerConfig();
      if (!cfg || !cfg.api || !cfg.clave) return abrirApp(accion, t.id);
      try {
        const r = await fetch(cfg.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ accion, id: t.id, clave: cfg.clave, quien: cfg.nombre }) });
        const j = await r.json();
        if (j.ok) await mostrarSimple(accion === 'tomar' ? 'Tomaste ' + t.id : t.id + ' completado', t.titulo, 'trabajo-' + t.id);
        else await mostrarSimple('No se pudo: ' + t.id, j.error || 'Intenta desde la app', 'trabajo-' + t.id);
      } catch (err) {
        await mostrarSimple('Sin conexión', 'Abre la app para ' + (accion === 'tomar' ? 'tomar ' : 'completar ') + t.id, 'trabajo-' + t.id);
      }
      avisarPaginas({ tipo: 'refrescar' });
    })());
    return;
  }
  e.waitUntil(abrirApp('info', t.id));
});

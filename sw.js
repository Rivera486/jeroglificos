// Guarda la app entera en el móvil. Si cambias algún archivo, sube el número de versión.
const VERSION = 'jeroglificos-20';
// Las fotos grandes (foto-*.jpg y lote-*.bin) no van aquí: se descargan desde la app, en otra caja que no se borra al actualizar.
const ARCHIVOS = ['./', 'index.html', 'estilos.css', 'signos-unicode.js', 'datos.js', 'historia.js', 'museo.js', 'guias.js', 'fotos.js', 'minis.js', 'fotos-guias.js', 'biografias.js', 'reconocer.js', 'lector-datos.js', 'lector.js', 'traducir.js', 'mapas.js', 'mapa.js', 'app.js', 'manifest.webmanifest', 'icono-192.png', 'icono-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('jeroglificos-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || (e.request.destination === 'image' ? caches.match(e.request, { ignoreSearch: true }) : null)).then(r => r || fetch(e.request).catch(() => e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});

/* Guarda la app en el teléfono para que abra sin conexión.
   La página, el código y los precios se piden siempre a la red primero; si no hay, se usa la última copia.
   Las letras y los íconos no cambian: salen de la copia. */
const COPIA = 'menues-v6';
const FIJOS = ['fuentes/bagel.woff2', 'fuentes/figtree.woff2', 'icono-192.png', 'icono-512.png'];
const ARCHIVOS = ['./', 'estilo.css', 'dibujos.js', 'app.js', 'datos.json', 'manifest.json', ...FIJOS];

self.addEventListener('install', e => e.waitUntil(
  caches.open(COPIA).then(c => c.addAll(ARCHIVOS.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('menues-') && k !== COPIA).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const pagina = e.request.mode === 'navigate', clave = pagina ? './' : e.request, fijo = FIJOS.some(f => u.pathname.endsWith('/' + f));
  const red = () => fetch(e.request, fijo ? {} : {cache: 'no-cache'}).then(r => {
    if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(COPIA).then(x => x.put(clave, c))); }
    return r;
  });
  const copia = () => caches.open(COPIA).then(x => x.match(clave));
  e.respondWith(fijo
    ? copia().then(r => r || red())
    : red().catch(() => copia().then(r => r || Response.error())));
});

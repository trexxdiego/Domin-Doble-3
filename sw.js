// Doble Tres: guarda el juego en el teléfono para abrirlo sin conexión.
const CACHE = 'doble-tres-v12';
const ARCHIVOS = ['./', 'index.html', 'avatar.js','v5.js','v6.js','beta14.js','boton.mp3','chat.js','cuenta.js','diseno.js','ficha.mp3','fondo.mp3','ganar.mp3','icono.png','icono512.png','intro.js','manifest.webmanifest','mensaje.mp3','menu.js','mini3d.js','online.js','paso.mp3','perder.mp3','perfil.js','revolver.mp3','tema.js','turno.mp3','v1.js','v2.js','v3.js','v4.js','sala.js','extras.js','icono192.png','icono-maskable.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  // Uno por uno: si falla un archivo, los demás se guardan igual
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(ARCHIVOS.map(a => c.add(new Request(a, { cache: 'reload' }))))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(n => n.startsWith('doble-tres-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

// Con internet usa la versión nueva; sin internet (o si tarda) usa la guardada
async function responder(req) {
  const cache = await caches.open(CACHE);
  const guardado = await cache.match(req.url, { ignoreSearch: true });
  // El audio puede pedir solo un trozo del archivo
  const rango = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range') || '');
  if (rango) {
    if (!guardado) return fetch(req);
    const datos = await guardado.arrayBuffer();
    const ini = Number(rango[1]), fin = rango[2] ? Math.min(Number(rango[2]), datos.byteLength - 1) : datos.byteLength - 1;
    return new Response(datos.slice(ini, fin + 1), { status: 206, headers: {
      'Content-Type': guardado.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': `bytes ${ini}-${fin}/${datos.byteLength}`, 'Content-Length': String(fin - ini + 1) } });
  }
  const red = fetch(req).then(async r => {
    if (r.status === 200) await cache.put(req.url.split('?')[0], r.clone());
    return r;
  });
  if (!guardado) return red;
  const espera = new Promise(ok => setTimeout(() => ok(guardado), 4000));
  return Promise.race([red.then(r => r.ok ? r : guardado).catch(() => guardado), espera]);
}

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(responder(e.request));
});

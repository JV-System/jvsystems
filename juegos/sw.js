/* La Juntada · service worker: guarda la app en el celu para jugar sin internet.
   Cuando cambies index.html, contenido.js o diccionario.js, subí el número de VERSION
   para que los celus que ya la tienen descarguen la versión nueva. */
const VERSION = "juntada-v53";
importScripts("voz/lista.js"); // define self.VOZ con los audios de la voz uruguaya
const CORE = ["./", "./index.html", "./contenido.js", "./diccionario.js", "./bingo-vivo.js", "./truco-arte.js", "./truco.js", "./truco-voz.js", "./truco-escuela.js", "./contrabando.js", "./frente.js","./conoces.js", "./mas-contenido.js", "./bolillero.js", "./calificar.js","./mesa.js", "./voz/lista.js", "./manifest.webmanifest", "../jvs-icon.png", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png", "./icons/apple-touch-icon.png", "./icons/favicon-64.png", "./icons/icono.svg"]
  .concat(Object.values(self.VOZ || {}).map(f => "./voz/" + f))
  .concat(["o", "c", "e", "b"].flatMap(p => [1, 2, 3, 4, 5, 6, 7, 10, 11, 12].map(n => `./naipes/${n}${p}.webp`)));

self.addEventListener("install", e => {
  // cache:"reload": baja todo de nuevo del servidor (el servidor dice "guardalo 10 minutos" y eso dejaba versiones viejas)
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith("juntada-") && k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const isFont = /(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (url.origin !== location.origin && !isFont) return;

  // La página principal: primero internet (para tener lo último), y si no hay, la guardada.
  if (req.mode === "navigate") {
    const home = new URL("./", self.registration.scope).pathname;
    if (url.pathname !== home && url.pathname !== home + "index.html") return; // otras páginas (ej. tele-loca) pasan derecho
    e.respondWith(
      fetch(req.url, { cache: "no-cache", credentials: "same-origin" }) // siempre pregunta al servidor si hay algo nuevo
        .then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put("./index.html", copy)); return res; })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  // Scripts y manifiesto de la app: primero internet (para que coincidan con la página), si no hay, lo guardado.
  if (url.origin === location.origin && /\.(js|webmanifest)$/.test(url.pathname)) {
    e.respondWith(
      fetch(req.url, { cache: "no-cache" })
        .then(res => { if (res && res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); } return res; })
        .catch(() => caches.match(req))
    );
    return;
  }

  // El resto (audios, íconos, letras): lo guardado al toque y se actualiza por detrás.
  e.respondWith(
    caches.match(req).then(hit => {
      const net = fetch(req)
        .then(res => { if (res && (res.ok || res.type === "opaque")) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); } return res; })
        .catch(() => hit);
      return hit || net;
    })
  );
});

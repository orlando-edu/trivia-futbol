const CACHE_NAME = 'trivia-futbol-ar-v9';

// Archivos esenciales que se descargan al instalar la PWA
const CORE_ASSETS = [
   './',
  './index.html',
  './manifest.json',
  './licencias.js',
  './assets/escudo-argentina.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/banners/afilia-temu.png',
  './assets/banners/banner-1.png',
  './assets/banners/b-bytelixir.png',
  './assets/banners/b-honeygain.png',
  './assets/banners/encuesta-1.png',
  './assets/banners/encuesta-2.png',
  './assets/escudo-argentinos.png',
  './assets/escudo-atleticotucuman.png',
  './assets/escudo-banfield.png',
  './assets/escudo-belgrano.png',
  './assets/escudo-boca.png',
  './assets/escudo-central.png',
  './assets/escudo-colon.png',
  './assets/escudo-estudiantes.png',
  './assets/escudo-gimnasia.png',
  './assets/escudo-godoycruz.png',
  './assets/escudo-huracan.png',
  './assets/escudo-independiente.png',
  './assets/escudo-independiente-rivadavia.png',
  './assets/escudo-instituto.png',
  './assets/escudo-lanus.png',
  './assets/escudo-newells.png',
  './assets/escudo-racing.png',
  './assets/escudo-river.png',
  './assets/escudo-san-lorenzo.png',
  './assets/escudo-san-martin-tucuman.png',
  './assets/escudo-talleres-cordoba.png',
  './assets/escudo-tigre.png',
  './assets/escudo-union-santafe.png',
  './assets/escudo-velez-sarfield.png'
  // Puedes agregar aquí tus JSON principales si quieres que estén offline desde el segundo 1:
  // './data/argentina.json',
  // './data/argentinos.json',
  // './data/atleticotucuman.json',
  // './data/banfield.json',
  // './data/belgrano.json',
  // './data/boca.json',
  // './data/colon.json',
  // './data/estudiantes.json',
  // './data/gimnasia.json',
  // './data/godoycruz.json',
  // './data/huracan.json',
  // './data/independiente.json',
  // './data/lanus.json',
  // './data/newells.json',
  // './data/racing.json',
  // './data/river.json',
  // './data/central.json',
  // './data/sanlorenzo.json',
  // './data/talleres.json',
  // './data/tigre.json',
  // './data/union.json',
  // './data/velez.json'
];

// 1. INSTALACIÓN: Guarda el núcleo de la app en caché
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(CORE_ASSETS);
    })
  );
  self.skipWaiting();
});

// 2. ACTIVACIÓN: Limpia versiones viejas de caché automáticamente
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// 3. INTERCEPTOR DE PETICIONES: Cache-First + Guardado dinámico de JSON
self.addEventListener('fetch', (event) => {
  // Solo interceptar peticiones GET (archivos locales y JSON)
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      // Si el archivo (HTML o JSON) ya está en caché, lo devuelve al instante (funciona offline)
      if (cachedResponse) {
        return cachedResponse;
      }

      // Si no está en caché (ej: un JSON de un club que el usuario abre por primera vez),
      // lo descarga de la red y guarda una copia en caché para futuras visitas sin internet
      return fetch(event.request)
        .then((networkResponse) => {
          if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
            return networkResponse;
          }

          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });

          return networkResponse;
        })
        .catch(() => {
          // Si no hay internet y el JSON nunca se había abierto antes
          if (event.request.url.endsWith('.json')) {
            return new Response(
              JSON.stringify([
                {
                  categoria: "Sin Conexión",
                  pregunta: "Aún no descargaste las preguntas de este club. Conéctate a internet una vez para guardarlo.",
                  opciones: ["Entendido"],
                  correcta: 0,
                  respuesta_resumida: "Modo Offline",
                  respuesta_ampliada: "Una vez que abras este club con conexión, quedará guardado en tu dispositivo."
                }
              ]),
              { headers: { 'Content-Type': 'application/json' } }
            );
          }
        });
    })
  );
});

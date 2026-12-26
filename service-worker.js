const CACHE = 'nachtwache-v1.10.3';

const FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './baby.jpg',
  './Dieter.jpg',
  './burg.jpg',
  './icon-192.png',
  './icon-512.png'
];

/* Neue Version installieren, aber noch NICHT aktivieren.
   Sie wartet, bis der Spieler auf "Jetzt aktualisieren" tippt. */
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(async cache => {
      for (const file of FILES) {
        try {
          await cache.add(file);
        } catch (e) {
          console.warn('Nicht gecacht:', file);
        }
      }
    })
  );
});

/* Nachricht vom Spiel: Spieler hat "Jetzt aktualisieren" getippt */
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

/* Aktiv werden: alte Caches löschen, Kontrolle übernehmen */
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== CACHE).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

/* Offline spielen: erst Cache, dann Netzwerk, Cache aktualisieren */
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then(cached => {
      const network = fetch(event.request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(event.request, copy));
        }
        return response;
      }).catch(() => cached);

      return cached || network;
    })
  );
});

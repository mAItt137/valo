const CACHE = 'nachtwache-v1.11.1';

const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './burg.jpg',
  './baby.jpg',
  './Dieter.jpg',
  './icon-192.png',
  './icon-512.png',
  './baby-schrei.mp3',

  './dieter/ruhe.mp3',
  './dieter/dach.mp3',
  './dieter/polizei.mp3',
  './dieter/baby.mp3',
  './dieter/wer.mp3',
  './dieter/silvester.mp3',
  './dieter/fenster.mp3',
  './dieter/knapp.mp3',
  './dieter/gesehen.mp3',
  './dieter/ordnungsamt.mp3',
  './dieter/auto.mp3',
  './dieter/zahlt.mp3',
  './dieter/bischof.mp3',
  './dieter/willibaldsburg.mp3',
  './dieter/altmuehl.mp3',
  './dieter/dom.mp3',
  './dieter/residenzplatz.mp3',
  './dieter/uni.mp3',
  './dieter/katze.mp3',
  './dieter/dollnstein.mp3',
  './dieter/mortuarium.mp3',
  './dieter/burglicht.mp3',
  './dieter/altmuehlkocht.mp3',
  './dieter/landrat.mp3',
  './dieter/weck.mp3',
  './dieter/gut.mp3'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(async cache => {
      for (const asset of ASSETS) {
        try {
          await cache.add(asset);
        } catch (err) {
          console.warn('Nicht im Cache:', asset, err);
        }
      }
    })
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key !== CACHE)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', event => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  /* HTML immer erst frisch vom Server, sonst alte Version */
  if (
    request.mode === 'navigate' ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('/index.html')
  ) {
    event.respondWith(
      fetch(request, { cache: 'no-store' })
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE).then(cache => {
            cache.put('./index.html', copy);
          });
          return response;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE);
          return (
            await cache.match('./index.html') ||
            await cache.match('./')
          );
        })
    );
    return;
  }

  /* Bilder, MP3s und Rest: erst Cache, sonst Netzwerk */
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then(cached => {
      if (cached) return cached;

      return fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then(cache => {
            cache.put(request, copy);
          });
        }
        return response;
      });
    })
  );
});

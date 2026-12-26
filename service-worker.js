const CACHE = 'nachtwache-v1.17.0';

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
  './dieter/gut.mp3',

  './dieter/unistadt.mp3',
  './dieter/archaeopteryx.mp3',
  './dieter/urvogel.mp3',
  './dieter/juravenator.mp3',
  './dieter/engel.mp3',
  './dieter/schutzengel.mp3',
  './dieter/gabrieli.mp3',
  './dieter/pedetti.mp3',
  './dieter/engeljakob.mp3',
  './dieter/barock.mp3',
  './dieter/dreissig.mp3',
  './dieter/schweden.mp3',
  './dieter/walburga.mp3',
  './dieter/willibald.mp3',
  './dieter/bonifatius.mp3',
  './dieter/karlsgraben.mp3',
  './dieter/roemer.mp3',
  './dieter/limes.mp3',
  './dieter/kelten.mp3',
  './dieter/hortus.mp3',
  './dieter/bastionsgarten.mp3',
  './dieter/brunnen.mp3',
  './dieter/spiegel.mp3',
  './dieter/mariensaeule.mp3',
  './dieter/marktplatz.mp3',
  './dieter/willibaldsbrunnen.mp3',
  './dieter/hofgarten.mp3',
  './dieter/muschelpavillon.mp3',
  './dieter/sommerresidenz.mp3',
  './dieter/notre.mp3',
  './dieter/rebdorf.mp3',
  './dieter/marienstein.mp3',
  './dieter/blumenberg.mp3',
  './dieter/steinbruch.mp3',
  './dieter/fossil.mp3',
  './dieter/ammonit.mp3',
  './dieter/flugsaurier.mp3',
  './dieter/quastenflosser.mp3',
  './dieter/altmuehltal.mp3',
  './dieter/radweg.mp3',
  './dieter/kanu.mp3',
  './dieter/jurabloc.mp3',
  './dieter/figurenfeld.mp3',
  './dieter/pappenheimer.mp3',
  './dieter/siboto.mp3',
  './dieter/domplatz.mp3',
  './dieter/leonrod.mp3',
  './dieter/rossmarkt.mp3',
  './dieter/westenvorstadt.mp3',
  './dieter/kapuziner.mp3',
  './dieter/heiliggrab.mp3',
  './dieter/studenten.mp3',
  './dieter/katholischeuni.mp3',
  './dieter/seminar.mp3',
  './dieter/trompete.mp3',
  './dieter/adler.mp3',
  './dieter/schoenblick.mp3',
  './dieter/bahnhof.mp3',
  './dieter/bahnhof2.mp3',
  './dieter/kipfenberg.mp3',
  './dieter/pappenheim.mp3',
  './dieter/solnhofen.mp3',
  './dieter/workerszell.mp3',
  './dieter/eistatt.mp3',
  './dieter/siebenhundert.mp3',
  './dieter/stadtrecht.mp3',
  './dieter/muenzrecht.mp3',
  './dieter/fuerstbischof.mp3',
  './dieter/residenz.mp3',
  './dieter/dieterhund.mp3',
  './dieter/dieterkatze2.mp3',
  './dieter/dieterfenster2.mp3',
  './dieter/dietergarten.mp3',
  './dieter/dieterbriefkasten.mp3',
  './dieter/dieterschlaf.mp3',
  './dieter/dieterkaffee.mp3',
  './dieter/dieterzeitung.mp3'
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

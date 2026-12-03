/**
 * New Phone PWA Offline App Shell & Runtime Caching Service Worker
 * Runs at '/' scope alongside OneSignalSDKWorker.js (isolated under '/push/onesignal/')
 */

const APP_SHELL_CACHE = 'newphone-shell-v3';
const RUNTIME_CACHE = 'newphone-runtime-v3';
const FONT_CACHE = 'newphone-fonts-v3';

const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
  '/logo.png',
];

const BYPASS_HOSTS = [
  'onesignal.com',
  'cdn.onesignal.com',
  'api.onesignal.com',
  'firestore.googleapis.com',
  'identitytoolkit.googleapis.com',
  'securetoken.googleapis.com',
  'firebaseinstallations.googleapis.com',
  'www.googleapis.com',
  'apis.google.com',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(APP_SHELL_CACHE).then(async (cache) => {
      await Promise.allSettled(
        PRECACHE_URLS.map(async (url) => {
          try {
            const res = await fetch(url, { cache: 'reload' });
            if (res && res.ok) {
              await cache.put(url, res);
            }
          } catch {
            // Skip unreachable optional assets during install
          }
        })
      );
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  const validCaches = new Set([APP_SHELL_CACHE, RUNTIME_CACHE, FONT_CACHE]);
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (!validCaches.has(key)) {
              return caches.delete(key);
            }
            return Promise.resolve(false);
          })
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Never intercept API routes, Vite internal endpoints, or OneSignal/Firebase APIs
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/.netlify/') ||
    url.pathname.startsWith('/push/onesignal/') ||
    url.pathname === '/OneSignalSDKWorker.js' ||
    url.pathname === '/OneSignalSDKUpdaterWorker.js' ||
    url.pathname.startsWith('/@vite') ||
    url.pathname.startsWith('/@react-refresh') ||
    url.pathname.startsWith('/@fs/') ||
    url.pathname.startsWith('/@id/') ||
    BYPASS_HOSTS.some((host) => url.hostname === host || url.hostname.endsWith('.' + host))
  ) {
    return;
  }

  // Google Fonts: Cache-First so Cairo Arabic typography works offline
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      caches.open(FONT_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        try {
          const networkRes = await fetch(request);
          if (networkRes && (networkRes.ok || networkRes.type === 'opaque')) {
            cache.put(request, networkRes.clone()).catch(() => {});
          }
          return networkRes;
        } catch {
          return cached || Response.error();
        }
      })
    );
    return;
  }

  // SPA Navigation: Network-First, falling back to cached app shell offline
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((networkRes) => {
          if (networkRes && networkRes.ok) {
            const copy = networkRes.clone();
            caches.open(APP_SHELL_CACHE).then((cache) => {
              cache.put('/', copy).catch(() => {});
            });
          }
          return networkRes;
        })
        .catch(async () => {
          const shellCache = await caches.open(APP_SHELL_CACHE);
          return (
            (await shellCache.match('/')) ||
            (await shellCache.match('/index.html')) ||
            (await caches.match(request)) ||
            Response.error()
          );
        })
    );
    return;
  }

  // Dev-mode source & pre-bundled Vite deps: Network-First so dynamic imports never receive stale module hashes
  if (
    url.origin === self.location.origin &&
    (url.pathname.startsWith('/src/') || url.pathname.startsWith('/node_modules/'))
  ) {
    event.respondWith(
      caches.open(RUNTIME_CACHE).then(async (cache) => {
        try {
          const networkRes = await fetch(request);
          if (networkRes && networkRes.ok) {
            cache.put(request, networkRes.clone()).catch(() => {});
            return networkRes;
          }
          const cached = await cache.match(request);
          return cached || networkRes;
        } catch {
          const cached = await cache.match(request);
          return cached || Response.error();
        }
      })
    );
    return;
  }

  // Same-origin built static assets (/assets/*, images, fonts, icons): Stale-While-Revalidate
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.open(RUNTIME_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((networkRes) => {
            if (networkRes && networkRes.ok) {
              cache.put(request, networkRes.clone()).catch(() => {});
            }
            return networkRes;
          })
          .catch(() => null);

        if (cached) {
          return cached;
        }
        const netRes = await networkPromise;
        if (netRes) return netRes;

        const shellFallback = await caches.match(request);
        return shellFallback || Response.error();
      })
    );
  }
});

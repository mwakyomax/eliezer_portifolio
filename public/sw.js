const CACHE_VERSION = 'v1';
const STATIC_CACHE = `portfolio-static-${CACHE_VERSION}`;
const MEDIA_CACHE = `portfolio-media-${CACHE_VERSION}`;
const API_CACHE = `portfolio-api-${CACHE_VERSION}`;

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) =>
      cache.addAll(['/favicon.svg', '/site.webmanifest']).catch(() => undefined)
    )
  );
});

self.addEventListener('activate', (event) => {
  const allowed = new Set([STATIC_CACHE, MEDIA_CACHE, API_CACHE]);
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => !allowed.has(k)).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Never cache admin, auth, messages, or system endpoints
  if (
    url.pathname.startsWith('/api/auth') ||
    url.pathname.startsWith('/api/messages') ||
    url.pathname.startsWith('/api/system') ||
    url.pathname.startsWith('/api/settings') ||
    url.pathname.startsWith('/admin') ||
    url.pathname.startsWith('/login')
  ) {
    return;
  }

  // 1. Immutable hashed assets & fonts: Cache-First
  if (
    (url.origin === self.location.origin && url.pathname.startsWith('/assets/')) ||
    url.hostname === 'fonts.gstatic.com'
  ) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response && response.ok) {
          cache.put(request, response.clone()).catch(() => undefined);
        }
        return response;
      })
    );
    return;
  }

  // 2. Uploaded profile/project media: Stale-While-Revalidate
  if (
    url.origin === self.location.origin &&
    (url.pathname.startsWith('/api/media/') || url.pathname.startsWith('/uploads/'))
  ) {
    event.respondWith(
      caches.open(MEDIA_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((response) => {
            if (response && response.ok) {
              cache.put(request, response.clone()).catch(() => undefined);
            }
            return response;
          })
          .catch(() => cached);
        return cached || networkPromise;
      })
    );
    return;
  }

  // 3. Portfolio bootstrap API (without explicit ?fresh=1): Network-First with cache fallback
  if (
    url.origin === self.location.origin &&
    url.pathname === '/api/portfolio' &&
    url.searchParams.get('fresh') !== '1'
  ) {
    event.respondWith(
      caches.open(API_CACHE).then(async (cache) => {
        try {
          const response = await fetch(request);
          if (response && response.ok) {
            cache.put(request, response.clone()).catch(() => undefined);
          }
          return response;
        } catch {
          const cached = await cache.match(request);
          if (cached) return cached;
          throw new Error('Network unavailable and no cached bootstrap data.');
        }
      })
    );
  }
});

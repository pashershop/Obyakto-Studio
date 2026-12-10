const CACHE_NAME = 'obyakto-studio-v3';

const PRECACHE_ASSETS = [
  '/',
  '/manifest.webmanifest',
  '/icon.svg',
  '/icon-maskable.svg',
  '/apple-touch-icon.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/fonts/NotoSansBengali.ttf',
  '/fonts/NotoSerifBengali.ttf',
  '/fonts/HindSiliguri-Regular.ttf',
  '/fonts/HindSiliguri-Bold.ttf',
  '/fonts/TiroBangla-Regular.ttf',
  '/fonts/TiroBangla-Italic.ttf',
  '/stickers/bird.svg',
  '/stickers/book.svg',
  '/stickers/broken-heart.svg',
  '/stickers/divider.svg',
  '/stickers/feather.svg',
  '/stickers/flower.svg',
  '/stickers/heart.svg',
  '/stickers/leaf.svg',
  '/stickers/line-ornament.svg',
  '/stickers/moon.svg',
  '/stickers/quote-marks.svg',
  '/stickers/rose.svg',
  '/stickers/stars.svg',
];

async function precacheShellAndDiscoveredBundles() {
  const cache = await caches.open(CACHE_NAME);

  // 1. Precache all static assets (fonts, icons, stickers, manifest)
  await Promise.allSettled(
    PRECACHE_ASSETS.map((url) =>
      cache.add(new Request(url, { cache: 'reload' })).catch(() => undefined)
    )
  );

  // 2. Fetch root HTML and automatically discover & cache all /_next/static/ JS & CSS bundles
  try {
    const rootRes = await fetch('/', { cache: 'reload' });
    if (rootRes && rootRes.ok) {
      await cache.put('/', rootRes.clone());
      const html = await rootRes.text();
      const matches = html.match(/\/_next\/static\/[^"'\s<>\\)]+/g) || [];
      const uniqueUrls = Array.from(new Set(matches));
      await Promise.allSettled(
        uniqueUrls.map((assetUrl) =>
          cache.add(new Request(assetUrl, { cache: 'reload' })).catch(() => undefined)
        )
      );
    }
  } catch {
    // Ignore if offline during SW update check
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(precacheShellAndDiscoveredBundles().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;

  if (data.type === 'CACHE_URLS' && Array.isArray(data.urls)) {
    event.waitUntil(
      caches.open(CACHE_NAME).then((cache) =>
        Promise.allSettled(
          data.urls.map(async (u) => {
            if (typeof u !== 'string') return;
            const existing = await cache.match(u);
            if (!existing) {
              await cache.add(u).catch(() => undefined);
            }
          })
        )
      )
    );
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navigation requests (supports TWA/APK query params like /?source=pwa)
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        try {
          const networkPromise = fetch(request).then((res) => {
            if (res && res.ok) {
              cache.put(request, res.clone());
              if (url.pathname === '/') {
                cache.put('/', res.clone());
              }
            }
            return res;
          });
          // Fast network attempt; fallback immediately to cached app shell if offline or slow
          return await networkPromise;
        } catch {
          const exact = await cache.match(request);
          if (exact) return exact;
          const rootMatch = await cache.match('/', { ignoreSearch: true });
          if (rootMatch) return rootMatch;
          return Response.error();
        }
      })()
    );
    return;
  }

  // Static bundled assets (fonts, icons, stickers, Next.js chunks): Cache-First for instant airplane-mode speed
  const isStaticAsset =
    url.pathname.startsWith('/fonts/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/stickers/') ||
    url.pathname.startsWith('/_next/static/') ||
    url.pathname === '/icon.svg' ||
    url.pathname === '/icon-maskable.svg' ||
    url.pathname === '/apple-touch-icon.png' ||
    url.pathname === '/manifest.webmanifest';

  if (isStaticAsset) {
    // Next.js dev mode attaches ?v= timestamps; prefer network when online so dev HTML & JS stay synced
    if (url.searchParams.has('v')) {
      event.respondWith(
        caches.open(CACHE_NAME).then(async (cache) => {
          try {
            const res = await fetch(request);
            if (res && res.ok) {
              cache.put(request, res.clone());
            }
            return res;
          } catch {
            const cached = await cache.match(request);
            return cached || Response.error();
          }
        })
      );
      return;
    }

    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        try {
          const res = await fetch(request);
          if (res && res.ok) {
            cache.put(request, res.clone());
          }
          return res;
        } catch {
          return cached || Response.error();
        }
      })
    );
    return;
  }

  // Other same-origin GET requests: Cache fallback
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request);
      try {
        const res = await fetch(request);
        if (res && res.ok) {
          cache.put(request, res.clone());
        }
        return res;
      } catch {
        return cached || Response.error();
      }
    })
  );
});

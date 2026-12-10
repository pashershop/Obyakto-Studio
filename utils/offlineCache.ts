export const OFFLINE_CACHE_NAME = 'obyakto-studio-v3';

export interface OfflineAuditStatus {
  swSupported: boolean;
  swActive: boolean;
  cacheReady: boolean;
  cachedCount: number;
  fontsCachedCount: number;
  totalFontsCount: number;
}

const REQUIRED_FONTS = [
  '/fonts/NotoSansBengali.ttf',
  '/fonts/NotoSerifBengali.ttf',
  '/fonts/HindSiliguri-Regular.ttf',
  '/fonts/HindSiliguri-Bold.ttf',
  '/fonts/TiroBangla-Regular.ttf',
  '/fonts/TiroBangla-Italic.ttf',
];

export function collectRuntimeSameOriginAssets(): string[] {
  if (typeof window === 'undefined' || typeof document === 'undefined') return [];
  const origin = window.location.origin;
  const urls = new Set<string>(['/', '/manifest.webmanifest', ...REQUIRED_FONTS]);

  document.querySelectorAll('script[src], link[href]').forEach((el) => {
    const raw = el.getAttribute('src') || el.getAttribute('href');
    if (!raw) return;
    try {
      const resolved = new URL(raw, origin);
      if (resolved.origin === origin) {
        urls.add(resolved.pathname + resolved.search);
      }
    } catch {
      // Ignore malformed attribute
    }
  });

  if ('performance' in window && typeof performance.getEntriesByType === 'function') {
    const entries = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    for (const entry of entries) {
      try {
        const resolved = new URL(entry.name, origin);
        if (
          resolved.origin === origin &&
          (resolved.pathname.startsWith('/_next/static/') ||
            resolved.pathname.startsWith('/fonts/') ||
            resolved.pathname.startsWith('/icons/') ||
            resolved.pathname.startsWith('/stickers/'))
        ) {
          urls.add(resolved.pathname + resolved.search);
        }
      } catch {
        // Ignore
      }
    }
  }

  return Array.from(urls);
}

export async function ensureRuntimeAssetsCached(): Promise<void> {
  if (typeof window === 'undefined') return;
  const urls = collectRuntimeSameOriginAssets();

  if ('caches' in window) {
    try {
      const cache = await caches.open(OFFLINE_CACHE_NAME);
      await Promise.allSettled(
        urls.map(async (u) => {
          const hit = await cache.match(u);
          if (!hit) {
            await cache.add(u).catch(() => undefined);
          }
        })
      );
    } catch {
      // Ignore restricted cache environments
    }
  }

  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({
      type: 'CACHE_URLS',
      urls,
    });
  }
}

export async function checkOfflineReadiness(): Promise<OfflineAuditStatus> {
  if (typeof window === 'undefined') {
    return {
      swSupported: false,
      swActive: false,
      cacheReady: false,
      cachedCount: 0,
      fontsCachedCount: 0,
      totalFontsCount: REQUIRED_FONTS.length,
    };
  }

  const swSupported = 'serviceWorker' in navigator;
  let swActive = false;
  if (swSupported) {
    try {
      const reg = await navigator.serviceWorker.getRegistration('/');
      swActive = !!(reg?.active || navigator.serviceWorker.controller);
    } catch {
      swActive = false;
    }
  }

  let cachedCount = 0;
  let fontsCachedCount = 0;

  if ('caches' in window) {
    try {
      const cache = await caches.open(OFFLINE_CACHE_NAME);
      const keys = await cache.keys();
      cachedCount = keys.length;
      const paths = new Set(keys.map((req) => new URL(req.url).pathname));
      for (const f of REQUIRED_FONTS) {
        if (paths.has(f)) fontsCachedCount += 1;
      }
    } catch {
      cachedCount = 0;
    }
  }

  return {
    swSupported,
    swActive,
    cacheReady: swActive && fontsCachedCount === REQUIRED_FONTS.length && cachedCount > 0,
    cachedCount,
    fontsCachedCount,
    totalFontsCount: REQUIRED_FONTS.length,
  };
}

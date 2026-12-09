'use client';

import { useEffect } from 'react';
import { ensureRuntimeAssetsCached } from '@/utils/offlineCache';

export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

    let cancelled = false;

    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then(() => navigator.serviceWorker.ready)
      .then(() => {
        if (!cancelled) {
          return ensureRuntimeAssetsCached();
        }
      })
      .catch(() => {
        // Silent failure if SW registration blocked in restricted frame
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}

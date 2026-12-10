'use client';

import { useEffect, useState } from 'react';

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const sync = () => {
      setIsOnline(typeof navigator !== 'undefined' ? navigator.onLine : true);
    };

    const rafId = window.requestAnimationFrame(sync);
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', sync);
    };
  }, []);

  return isOnline;
}

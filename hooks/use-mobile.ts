'use client';

import { useEffect, useState } from 'react';

const MOBILE_BREAKPOINT = 768;

export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const update = () => setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);

    const rafId = window.requestAnimationFrame(update);
    mql.addEventListener('change', update);

    return () => {
      window.cancelAnimationFrame(rafId);
      mql.removeEventListener('change', update);
    };
  }, []);

  return isMobile;
}

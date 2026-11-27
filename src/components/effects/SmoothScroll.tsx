'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { setLenisInstance } from '@/lib/scroll';

export function SmoothScroll() {
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) return;

    const lenis = new Lenis({ autoRaf: true });
    const handleScroll = () => window.dispatchEvent(new Event('lenis-scroll'));
    setLenisInstance(lenis);
    lenis.on('scroll', handleScroll);

    return () => {
      setLenisInstance(null);
      lenis.off('scroll', handleScroll);
      lenis.destroy();
    };
  }, [prefersReducedMotion]);

  return null;
}

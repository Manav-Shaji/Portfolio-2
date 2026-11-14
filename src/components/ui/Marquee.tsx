'use client';

import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/primitives/button';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

type Props = {
  items: readonly string[];
};

export function Marquee({ items }: Props) {
  const marqueeRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const marquee = marqueeRef.current;
    if (!marquee) return;
    if (typeof IntersectionObserver === 'undefined') {
      marquee.dataset.visible = 'true';
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      marquee.dataset.visible = String(entry?.isIntersecting ?? false);
    });
    observer.observe(marquee);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={marqueeRef}
      className="tech-marquee"
      role="group"
      aria-label="Technology highlights"
      data-visible="false"
      data-paused={isPaused || prefersReducedMotion}
    >
      <div id="technology-ticker-track" className="tech-marquee-track" aria-hidden="true">
        {[...items, ...items].map((technology, index) => (
          <span className="tech-marquee-item" key={`${technology}-${index}`}>
            {technology}
          </span>
        ))}
      </div>
      <ul className="sr-only" aria-label="Technology highlights">
        {items.map((technology) => (
          <li key={technology}>{technology}</li>
        ))}
      </ul>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label={
          prefersReducedMotion
            ? 'Technology ticker animation disabled by reduced motion preference'
            : isPaused
              ? 'Resume technology ticker'
              : 'Pause technology ticker'
        }
        aria-pressed={isPaused || prefersReducedMotion}
        aria-controls="technology-ticker-track"
        disabled={prefersReducedMotion}
        onClick={() => setIsPaused((paused) => !paused)}
        className="absolute right-4 top-1/2 z-10 min-h-11 min-w-11 -translate-y-1/2 rounded-full border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--accent)] hover:bg-[var(--surface-raised)] hover:text-[var(--accent)] active:scale-95 motion-reduce:active:scale-100 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPaused ? (
          <Play aria-hidden="true" className="h-4 w-4" />
        ) : (
          <Pause aria-hidden="true" className="h-4 w-4" />
        )}
      </Button>
    </div>
  );
}

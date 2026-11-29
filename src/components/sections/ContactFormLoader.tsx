'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';

const ContactForm = dynamic(
  () => import('./ContactForm').then((module) => module.ContactForm),
  { ssr: false, loading: () => <ContactFormPlaceholder /> },
);

type ContactFormLoaderProps = {
  emailConfigured: boolean;
};

function ContactFormPlaceholder({
  emailConfigured = true,
}: {
  emailConfigured?: boolean;
}) {
  const sizeClass = emailConfigured
    ? 'min-h-[800px] md:min-h-[370px]'
    : 'min-h-[350px]';

  return (
    <div
      aria-hidden="true"
      className={`mt-8 rounded-xl bg-[var(--contact-paper)] ${sizeClass}`}
    />
  );
}

export function ContactFormLoader({ emailConfigured }: ContactFormLoaderProps) {
  const placeholderRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const placeholder = placeholderRef.current;
    if (!placeholder || shouldLoad) return;
    if (typeof IntersectionObserver === 'undefined') {
      const frame = window.requestAnimationFrame(() => setShouldLoad(true));
      return () => window.cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        setShouldLoad(true);
      },
      { rootMargin: '600px 0px' },
    );

    observer.observe(placeholder);
    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <div ref={placeholderRef}>
      {shouldLoad ? (
        <ContactForm emailConfigured={emailConfigured} />
      ) : (
        <ContactFormPlaceholder emailConfigured={emailConfigured} />
      )}
    </div>
  );
}

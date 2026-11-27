'use client';

import dynamic from 'next/dynamic';
const SmoothScroll = dynamic(
  () => import('./SmoothScroll').then((module) => module.SmoothScroll),
  { loading: () => null },
);
const ScrollProgress = dynamic(
  () => import('./ScrollProgress').then((module) => module.ScrollProgress),
  { loading: () => null },
);
export function SiteEffects() {
  return (
    <>
      <SmoothScroll />
      <ScrollProgress />
    </>
  );
}

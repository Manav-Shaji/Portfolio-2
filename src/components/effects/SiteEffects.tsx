'use client';

import dynamic from 'next/dynamic';
const ScrollProgress = dynamic(
  () => import('./ScrollProgress').then((module) => module.ScrollProgress),
  { loading: () => null },
);
export function SiteEffects() {
  return (
    <>
      <ScrollProgress />
    </>
  );
}

import type { MetadataRoute } from 'next';
import { getMetadataBase } from '@/lib/metadata';

export default function sitemap(): MetadataRoute.Sitemap {
  const metadataBase = getMetadataBase(
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.NODE_ENV,
  );
  if (!metadataBase) return [];

  return [
    { url: metadataBase.origin },
    { url: new URL('/about', metadataBase).toString() },
    { url: new URL('/work', metadataBase).toString() },
    { url: new URL('/skills', metadataBase).toString() },
    { url: new URL('/contact', metadataBase).toString() },
  ];
}

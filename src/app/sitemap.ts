import type { MetadataRoute } from 'next';
import { getMetadataBase } from '@/lib/metadata';

export default function sitemap(): MetadataRoute.Sitemap {
  const metadataBase = getMetadataBase(
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.NODE_ENV,
  );
  if (!metadataBase) return [];

  return [{ url: metadataBase.origin }];
}

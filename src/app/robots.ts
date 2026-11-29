import type { MetadataRoute } from 'next';
import { getMetadataBase } from '@/lib/metadata';

export default function robots(): MetadataRoute.Robots {
  const metadataBase = getMetadataBase(
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.NODE_ENV,
  );

  return {
    rules: { userAgent: '*', allow: '/' },
    ...(metadataBase ? { sitemap: new URL('/sitemap.xml', metadataBase).toString() } : {}),
  };
}

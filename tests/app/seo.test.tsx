import { createElement } from 'react';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import robots from '../../src/app/robots';
import sitemap from '../../src/app/sitemap';
import { site, profile } from '@/data/site';

vi.mock('next/font/google', () => ({
  Inter: () => ({ variable: '--font-sans' }),
  Geist_Mono: () => ({ variable: '--font-mono' }),
}));

vi.mock('@vercel/analytics/next', () => ({
  Analytics: () => null,
}));

vi.mock('@/components/ui/ThemeProvider', () => ({
  ThemeProvider: ({ children }: { children: ReactNode }) => children,
}));

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('SEO metadata routes', () => {
  it('uses the configured site origin in sitemap and robots output', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://portfolio.example');

    expect(sitemap()).toEqual([{ url: 'https://portfolio.example' }]);
    expect(robots()).toEqual({
      rules: { userAgent: '*', allow: '/' },
      sitemap: 'https://portfolio.example/sitemap.xml',
    });
  });

  it('omits absolute URLs when no public site origin is configured', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', '');

    expect(sitemap()).toEqual([]);
    expect(robots()).toEqual({ rules: { userAgent: '*', allow: '/' } });
  });

  it('renders the Person schema with the configured URL and social profiles', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://portfolio.example');
    vi.resetModules();
    const { default: RootLayout } = await import('../../src/app/layout');
    const markup = renderToStaticMarkup(
      createElement(RootLayout, null, createElement('main')),
    );
    const schemaScript = markup.match(
      /<script type="application\/ld\+json">([^<]+)<\/script>/,
    );

    expect(schemaScript).not.toBeNull();
    expect(JSON.parse(schemaScript?.[1] ?? '{}')).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: profile.name,
      jobTitle: profile.role,
      url: 'https://portfolio.example',
      sameAs: site.socials.map((social) => social.href),
    });
  });
});

import type { Metadata, Viewport } from 'next';
import { Inter, Geist_Mono } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import { profile, site } from '@/data/site';
import { getMetadataBase } from '@/lib/metadata';
import { THEME_PREFERENCE_STORAGE_KEY } from '@/lib/theme';
import { ThemeProvider } from '@/components/ui/ThemeProvider';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-mono',
});

const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const metadataBase = getMetadataBase(configuredSiteUrl, process.env.NODE_ENV);
const siteTitle = 'Manav Shaji | Frontend and full-stack developer';
const siteDescription =
  'Portfolio of Manav Shaji, a frontend and full-stack developer based in Kozhikode, Kerala.';
const personSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  jobTitle: profile.role,
  ...(metadataBase ? { url: metadataBase.origin } : {}),
  sameAs: site.socials.map((social) => social.href),
};
const themeInitializationScript = `(() => {
  let preference = 'system';
  try {
    const stored = window.localStorage.getItem(${JSON.stringify(THEME_PREFERENCE_STORAGE_KEY)});
    if (stored === 'light' || stored === 'dark' || stored === 'system') preference = stored;
  } catch (error) {
    console.warn('Unable to read the saved theme preference; using the system setting.', error);
  }

  let systemPrefersDark = true;
  try {
    systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch (error) {
    console.warn('Unable to read the system color preference; defaulting to dark.', error);
  }

  const resolvedTheme =
    preference === 'system' ? (systemPrefersDark ? 'dark' : 'light') : preference;
  const root = document.documentElement;
  root.dataset.theme = resolvedTheme;
  root.dataset.themePreference = preference;
  root.classList.toggle('dark', resolvedTheme === 'dark');

  const themeColor = document.querySelector('meta[name="theme-color"]');
  const background = window.getComputedStyle(root).getPropertyValue('--bg').trim();
  if (themeColor && background) themeColor.setAttribute('content', background);
})();`;

export const metadata: Metadata = {
  ...(metadataBase
    ? {
        metadataBase,
        alternates: {
          canonical: '/',
        },
      }
    : {}),
  title: {
    default: siteTitle,
    template: '%s | Manav Shaji',
  },
  description: siteDescription,
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    type: 'website',
    siteName: 'Manav Shaji',
    ...(metadataBase
      ? {
          url: '/',
          images: [{ url: '/opengraph-image' }],
        }
      : {}),
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteDescription,
    ...(metadataBase ? { images: ['/opengraph-image'] } : {}),
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f7f4' },
    { media: '(prefers-color-scheme: dark)', color: '#050505' },
  ],
  colorScheme: 'dark light',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistMono.variable} dark`}
      data-theme="dark"
      data-theme-preference="system"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitializationScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personSchema).replace(/</g, '\\u003c'),
          }}
        />
      </head>
      <body className="min-h-screen bg-[var(--bg)] text-[var(--text)] antialiased">
        <ThemeProvider>{children}</ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
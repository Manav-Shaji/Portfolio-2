import type { Metadata, Viewport } from 'next';
import { Instrument_Serif, Inter, Geist_Mono } from 'next/font/google';
import { Toaster } from 'sonner';
import { Analytics } from '@vercel/analytics/next';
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

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['italic'],
  display: 'swap',
  variable: '--font-serif',
});

const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const isLocalSiteUrl =
  !configuredSiteUrl ||
  ['localhost', '127.0.0.1', '::1'].includes(new URL(configuredSiteUrl).hostname);
const metadataBase =
  configuredSiteUrl && !isLocalSiteUrl ? new URL(configuredSiteUrl) : undefined;
const siteTitle = 'Manav Shaji | Full-Stack Developer';
const siteDescription =
  'Developer portfolio for Manav Shaji, focusing on frontend and full-stack product engineering.';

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
  themeColor: '#050505',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistMono.variable} ${instrumentSerif.variable} dark`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-[var(--bg)] text-[var(--text)] antialiased">
        {children}
        <Toaster richColors position="top-right" />
        <Analytics />
      </body>
    </html>
  );
}
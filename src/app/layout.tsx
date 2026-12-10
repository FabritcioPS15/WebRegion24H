import './globals.css';
import type { Metadata } from 'next';
import Providers from './providers';

const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

function safeSiteUrl(url: string): URL {
  try {
    return new URL(url);
  } catch {
    return new URL('http://localhost:3000');
  }
}

const siteUrl = safeSiteUrl(rawSiteUrl).origin;

const supabaseOrigin = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? safeSiteUrl(process.env.NEXT_PUBLIC_SUPABASE_URL).origin
  : null;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'NOTICIAS 24H | Periodismo Independiente',
    template: '%s | NOTICIAS 24H',
  },
  description:
    'Periódico digital con noticias de última hora, reportajes, podcasts y videos con foco regional, nacional e internacional.',
  keywords: [
    'noticias',
    'peru',
    'region',
    'nacionales',
    'internacionales',
    'economia',
    'deportes',
    'podcasts',
    'videos',
    'periodismo',
  ],
  authors: [{ name: 'NOTICIAS 24H', url: siteUrl }],
  publisher: 'NOTICIAS 24H',
  category: 'news',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    type: 'website',
    siteName: 'NOTICIAS 24H',
    url: siteUrl,
    title: 'NOTICIAS 24H | Periodismo Independiente',
    description:
      'Noticias, podcasts y videos con foco regional. Cobertura de última hora, economía, deportes y cultura.',
    locale: 'es_PE',
    images: [
      {
        url: `${siteUrl}/android-chrome-512x512.png`,
        width: 512,
        height: 512,
        alt: 'NOTICIAS 24H',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NOTICIAS 24H | Periodismo Independiente',
    description:
      'Noticias, podcasts y videos con foco regional. Cobertura de última hora, economía, deportes y cultura.',
    images: [`${siteUrl}/android-chrome-512x512.png`],
  },
  icons: {
    // primary icon (used by most browsers)
    icon: [
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      // SVG version for modern browsers (keeps it sharp at any size)
      { url: '/favicon.svg', type: 'image/svg+xml' }
    ],
    // legacy shortcut icon for some older versions of IE/Edge
    shortcut: '/favicon.ico',
    // Apple touch (iOS) icon
    apple: '/apple-touch-icon.png',
    // mask-icon for Safari pinned tabs (uses monochrome version)
    other: [
      { rel: 'mask-icon', url: '/favicon.svg', color: '#000000' }
    ]
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'NewsMediaOrganization',
      '@id': `${siteUrl}/#organization`,
      name: 'NOTICIAS 24H',
      url: siteUrl,
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}/android-chrome-512x512.png`,
      },
      sameAs: [],
    },
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: siteUrl,
      name: 'NOTICIAS 24H',
      publisher: { '@id': `${siteUrl}/#organization` },
      inLanguage: 'es-PE',
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="preconnect" href="https://images.pexels.com" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Playfair+Display:ital,wght@0,600;0,700;0,900;1,400&display=swap"
          rel="stylesheet"
        />
        {supabaseOrigin && <link rel="preconnect" href={supabaseOrigin} />}
        <link rel="dns-prefetch" href="https://www.youtube.com" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}


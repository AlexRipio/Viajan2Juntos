import type { Metadata, Viewport } from 'next'
import { JsonLd } from '@/components/json-ld'
import { MotionExperience } from '@/components/motion-experience'
import { AnalyticsConsent } from '@/components/analytics-consent'
import { adsenseClient } from '@/src/lib/adsense'
import { authors, contactEmail, defaultSocialImage, siteDescription, siteName, siteUrl, tiktokUrl } from '@/src/data/siteSeo'
import { grafo, idMarca, idWeb, personas } from '@/src/lib/seo'
import './album.css'

export const metadata: Metadata = {
  title: {
    default: 'Viajan2Juntos — Dos viajeros, un mapa y muchas historias',
    template: '%s — Viajan2Juntos',
  },
  description: siteDescription,
  metadataBase: new URL(siteUrl),
  applicationName: siteName,
  authors,
  creator: 'Andrea y Alejandro',
  publisher: siteName,
  category: 'travel',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    title: siteName,
    description: siteDescription,
    type: 'website',
    locale: 'es_ES',
    url: siteUrl,
    siteName,
    images: [{ url: defaultSocialImage, width: 2400, height: 1260, alt: 'Logo de Viajan2Juntos' }],
  },
  // Sin título ni foto: X usa los de Open Graph de cada página.
  twitter: { card: 'summary_large_image' },
  verification: {
    google: 'v8NCp-2SF9WZhMmesZWCd-Co1xJ774qluerAnT5afUw',
    other: { 'msvalidate.01': 'DC26CE70EE625CF7EE2DDE8C54868B3A' }, // Bing Webmaster Tools
  },
  icons: {
    icon: [
      { url: '/brand/icono-v2.svg', type: 'image/svg+xml', sizes: 'any' },
      { url: '/favicon-48.png?v=2', type: 'image/png', sizes: '48x48' },
      { url: '/favicon-96.png?v=2', type: 'image/png', sizes: '96x96' },
      { url: '/icon.png?v=2', type: 'image/png', sizes: '512x512' },
    ],
    shortcut: '/favicon-48.png?v=2',
    apple: [{ url: '/apple-icon.png?v=2', type: 'image/png', sizes: '180x180' }],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#123f35',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        {['shantell', 'londrina', 'caveat'].map((letra) => (
          <link key={letra} rel="preload" as="font" type="font/woff2" href={`/album/${letra}.woff2`} crossOrigin="anonymous" />
        ))}
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=window.gtag||gtag;gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500});gtag('set','ads_data_redaction',true);window.__v2jConsentDefaultsSet=true;`,
          }}
        />
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
          crossOrigin="anonymous"
        />
      </head>
      <body>
        {/* Los textos aparecen con animación: sin JavaScript se enseñan directamente. */}
        <noscript><style>{'.v2-reveal, .kinetic-word { opacity: 1 !important; transform: none !important; }'}</style></noscript>
        <JsonLd
          data={grafo(
            {
              '@type': 'WebSite',
              '@id': idWeb,
              url: siteUrl,
              name: siteName,
              alternateName: ['Viajan 2 Juntos', 'V2J'],
              description: siteDescription,
              inLanguage: 'es-ES',
              publisher: { '@id': idMarca },
            },
            {
              '@type': 'Organization',
              '@id': idMarca,
              name: siteName,
              url: siteUrl,
              description: siteDescription,
              email: contactEmail,
              logo: { '@type': 'ImageObject', url: `${siteUrl}/icon.png`, width: 512, height: 512 },
              sameAs: [tiktokUrl],
              knowsAbout: ['viajes en pareja', 'rutas por libre', 'itinerarios de viaje', 'Costa Rica'],
              founder: personas,
            },
          )}
        />
        <MotionExperience />
        {children}
        <AnalyticsConsent />
      </body>
    </html>
  )
}

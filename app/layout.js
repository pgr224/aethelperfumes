import './globals.css';
import { Suspense } from 'react';
import Script from 'next/script';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ThemeConfig from '@/components/ThemeConfig';
import PromoBar from '@/components/PromoBar';
import ReferralHydrator from '@/components/ReferralHydrator';
import Heartbeat from '@/components/Heartbeat';
import AnalyticsTracker from '@/components/AnalyticsTracker';
import CookieBanner from '@/components/CookieBanner';
import { SITE_URL, SITE_NAME, CONTACT_EMAIL } from '@/lib/site';

const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || '';
const HAS_REAL_ADSENSE = /^ca-pub-\d{10,}$/.test(ADSENSE_CLIENT);

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'AETHEL PARFUMS | Luxury Extraits & Niche Perfumes in India',
    template: '%s | AETHEL PARFUMS'
  },
  description: 'Discover AETHEL PARFUMS — royal extrait de parfum collections crafted with imperial oud, smoked amber, sacred lily, and noble vetiver. Pan-India delivery; global online catalogue.',
  keywords: [
    'luxury perfume India',
    'niche fragrance India',
    'extrait de parfum',
    'oud perfume India',
    'Aethel Parfums',
    'artisanal scents',
    'long lasting luxury perfume',
    'Kings Collection perfume',
    'Queens Collection perfume'
  ],
  openGraph: {
    title: 'AETHEL PARFUMS | Luxury Extraits & Niche Perfumes in India',
    description: 'Discover extraordinary niche perfume creations, royal extraits, and artisanal fragrances. Express delivery across India.',
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: 'en_IN',
    type: 'website',
    images: [
      {
        url: '/aethel_hero.png',
        width: 1200,
        height: 630,
        alt: 'AETHEL PARFUMS — Secret for a Luxurious Life',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AETHEL PARFUMS | Haute Parfumerie',
    description: 'Royal extraits & luxury niche fragrances. Express pan-India delivery.',
    images: ['/aethel_hero.png'],
  },
  icons: {
    icon: [
      { url: '/icons/aethel-emblem.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico' },
    ],
    shortcut: '/favicon.ico',
    apple: '/favicon.ico',
  },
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
  other: HAS_REAL_ADSENSE ? { 'google-adsense-account': ADSENSE_CLIENT } : {},
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#0e0d0b',
};

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/aethel_logo.png`,
  description: 'Haute Parfumerie & luxury extrait de parfum house delivering across India.',
  email: CONTACT_EMAIL,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Mumbai',
    addressRegion: 'Maharashtra',
    addressCountry: 'IN',
  },
  areaServed: {
    '@type': 'Country',
    name: 'India',
  },
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'AETHEL PARFUMS',
  url: SITE_URL,
  potentialAction: {
    '@type': 'SearchAction',
    target: `${SITE_URL}/products?search={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
      </head>
      <body>
        {HAS_REAL_ADSENSE && (
          <Script
            id="google-adsense"
            async
            strategy="afterInteractive"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
            crossOrigin="anonymous"
          />
        )}
        <ThemeConfig />
        <PromoBar />
        <Header />
        <main>{children}</main>
        <Footer />
        <Suspense fallback={null}>
          <ReferralHydrator />
          <AnalyticsTracker />
        </Suspense>
        <CookieBanner />
        <Heartbeat />
        <div id="toast-container"></div>
      </body>
    </html>
  );
}

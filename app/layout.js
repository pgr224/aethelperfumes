import './globals.css';
import { Suspense } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ThemeConfig from '@/components/ThemeConfig';
import PromoBar from '@/components/PromoBar';
import ReferralHydrator from '@/components/ReferralHydrator';
import Heartbeat from '@/components/Heartbeat';
import AnalyticsTracker from '@/components/AnalyticsTracker';
import CookieBanner from '@/components/CookieBanner';

export const metadata = {
  metadataBase: new URL('https://aethelparfums.com'),
  title: {
    default: 'AETHEL PARFUMS | Haute Parfumerie & Luxury Fragrances',
    template: '%s | AETHEL PARFUMS'
  },
  description: 'Discover extraordinary niche perfume creations, royal extraits, and artisanal fragrances crafted for a regal sensory experience.',
  keywords: ['luxury perfume', 'niche fragrance', 'extrait de parfum', 'artisanal scents', 'indian luxury perfume', 'aethel parfums'],
  openGraph: {
    title: 'AETHEL PARFUMS | Haute Parfumerie & Luxury Fragrances',
    description: 'Discover extraordinary niche perfume creations and royal extraits.',
    url: 'https://aethelparfums.com',
    siteName: 'AETHEL PARFUMS',
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AETHEL PARFUMS',
    description: 'Haute Parfumerie & Luxury Fragrances',
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
    apple: '/favicon.ico',
  },
  robots: {
    index: true,
    follow: true,
  }
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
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

import type { Metadata, Viewport } from 'next';
import { Inter, Oswald, JetBrains_Mono } from 'next/font/google';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RevealObserver from '@/components/RevealObserver';
import Script from 'next/script';
import JsonLd from '@/components/JsonLd';
import './globals.css';

/* Type system rebuilt from the Phantom + MetaMask code (Dec 2026):
   Phantom's UI font in their served CSS is Inter (self-hosted, weights
   400–800); MetaMask's headline face GrotzecCondensed is proprietary,
   and MetaMask's own token chain falls back to Oswald — so Oswald is
   the documented metric substitute for the condensed display face.
   MetaMask's mono is JetBrains Mono. All three are open fonts loaded
   via Google Fonts. */
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const oswald = Oswald({
  weight: ['500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-oswald',
  display: 'swap',
});

const jetBrainsMono = JetBrains_Mono({
  weight: ['400', '500', '600'],
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

/* Mobile-first viewport: most customers arrive on a phone.
   viewport-fit=cover lets the sticky nav and footer use the
   notch / home-indicator safe areas instead of letterboxing. */
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#041E3A',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://octrawallet.com'),
  applicationName: 'Octra Wallet',
  title: {
    default: 'Octra Wallet — Free PVAC Privacy Wallet for Octra (OCT) | Android & Desktop',
    template: '%s | Octra Wallet',
  },
  description:
    'Download Octra Wallet — the free, open-source, non-custodial wallet for Octra (OCT) on Android, Windows, macOS and Linux. Native PVAC privacy operations, stealth transfers, live portfolio tracking, multi-wallet support, built-in Exchange and the first mobile Circles viewer. No wallet server needed.',
  keywords: [
    'Octra wallet', 'OCT wallet', 'Octra wallet download', 'PVAC wallet', 'privacy crypto wallet',
    'non-custodial wallet', 'stealth transfers', 'Octra Network', 'OCT cryptocurrency', 'Circles viewer',
    'oct://', 'Web3 wallet', 'crypto wallet Android', 'crypto wallet desktop', 'open source wallet',
  ],
  authors: [{ name: 'Xyntera', url: 'https://github.com/Xyntera' }],
  creator: 'Xyntera',
  publisher: 'Xyntera',
  category: 'Finance',
  alternates: { canonical: 'https://octrawallet.com' },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  openGraph: {
    type: 'website',
    siteName: 'Octra Wallet',
    locale: 'en_US',
    url: 'https://octrawallet.com',
    title: 'Octra Wallet — Free PVAC Privacy Wallet for Octra (OCT)',
    description:
      'Free, open-source, non-custodial Octra (OCT) wallet for Android & desktop. Native PVAC privacy, stealth transfers, live portfolio, built-in Exchange and Circles viewer.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Octra Wallet — Free PVAC Privacy Wallet for Octra (OCT)',
    description:
      'Free, open-source Octra (OCT) wallet for Android & desktop with native PVAC privacy, stealth transfers, live portfolio, and the first mobile Circles viewer.',
  },
  icons: {
    icon: [{ url: '/assets/favicon.png', sizes: '32x32', type: 'image/png' }],
    apple: [{ url: '/assets/favicon.png' }],
  },
};

const siteGraph = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://octrawallet.com/#org',
      name: 'Octra Wallet',
      url: 'https://octrawallet.com',
      logo: 'https://octrawallet.com/assets/favicon.png',
      sameAs: ['https://github.com/Xyntera/Octra-Wallet'],
    },
    {
      '@type': 'WebSite',
      '@id': 'https://octrawallet.com/#site',
      url: 'https://octrawallet.com',
      name: 'Octra Wallet',
      publisher: { '@id': 'https://octrawallet.com/#org' },
      inLanguage: 'en',
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${oswald.variable} ${jetBrainsMono.variable}`}>
      <head>
        <meta name="theme-color" content="#041E3A" />
      </head>
      <body>
        <Script id="reveal-arm" strategy="beforeInteractive">
          {`document.documentElement.classList.add('js')`}
        </Script>
        <JsonLd schema={siteGraph} />
        <a className="skip-link" href="#main-content">Skip to content</a>
        <Header />
        <RevealObserver />
        <div id="main-content">{children}</div>
        <Footer />
      </body>
    </html>
  );
}

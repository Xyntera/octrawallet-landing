import type { Metadata } from 'next';
import { Outfit, IBM_Plex_Mono } from 'next/font/google';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RevealObserver from '@/components/RevealObserver';
import Script from 'next/script';
import JsonLd from '@/components/JsonLd';
import './globals.css';

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  weight: ['400', '500', '600'],
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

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
    <html lang="en" className={`${outfit.variable} ${ibmPlexMono.variable}`}>
      <head>
        <meta name="theme-color" content="#000000" />
      </head>
      <body>
        <Script id="reveal-arm" strategy="beforeInteractive">
          {`document.documentElement.classList.add('js')`}
        </Script>
        <JsonLd schema={siteGraph} />
        <Header />
        <RevealObserver />
        {children}
        <Footer />
      </body>
    </html>
  );
}

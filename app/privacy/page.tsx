import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { absolute: 'Privacy Policy — Octra Wallet Collects No Personal Data' },
  description:
    'Octra Wallet collects no personal data. Keys stay on your device; the app talks to the Octra network, CoinGecko prices and public Ethereum RPCs only where a feature needs them.',
  alternates: { canonical: 'https://octrawallet.com/privacy' },
  openGraph: {
    title: 'Privacy Policy — Octra Wallet Collects No Personal Data',
    description: 'No accounts, no analytics in the app, no wallet server. Keys stay on your device.',
    url: 'https://octrawallet.com/privacy',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Octra Wallet Privacy Policy',
    description: 'No personal data collected. Keys stay on your device.',
  },
};

export default function PrivacyPage() {
  return (
    <main>
      <div className="section-shell">
        <div className="tx-top reveal" style={{ maxWidth: 760, margin: '0 auto', padding: '72px 0 96px' }}>
          <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', marginBottom: '2rem' }}>Privacy Policy</h1>
          <p style={{ color: 'var(--muted-2)', fontSize: '0.85rem', marginBottom: '2.5rem', fontFamily: 'var(--mono)' }}>Last updated: December 2026</p>

          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>1. No data collection</h2>
            <p>Octra Wallet does not collect, transmit, store, or share any personal data. The app is non-custodial. Your private keys, seed phrase, PIN, and wallet data never leave your device.</p>
          </section>

          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>2. Network requests</h2>
            <p>The app communicates directly with the Octra network RPC endpoint (<span className="mono">octra.network</span>) to fetch balances, submit transactions, and retrieve transaction history. No intermediary server is used. The Portfolio tab fetches OCT/USD price data from the CoinGecko public API. Bridge features talk directly to public Ethereum RPC endpoints to verify wOCT claims and bridge-back burns. Circles and OctraStudio features connect to the Octra node you select (mainnet or devnet).</p>
          </section>

          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>3. Local storage</h2>
            <p>All sensitive data (private keys, seed phrases, PIN) is stored locally on your device using Android&apos;s encrypted secure storage (<span className="mono">flutter_secure_storage</span>). This data is protected by your device&apos;s hardware security module where available.</p>
          </section>

          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>4. This website</h2>
            <p>This website (<span className="mono">octrawallet.com</span>) is a static informational site hosted on Vercel. Vercel may collect standard web server logs (IP addresses, user agents, referrers) as part of its hosting service. We do not use analytics, tracking pixels, or cookies beyond what Vercel provides. The bridge page on this site saves the transfers you choose to track in your own browser's local storage only — that list never leaves your device and you can remove entries at any time.</p>
          </section>

          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>5. Open source</h2>
            <p>The full source code of Octra Wallet is published on <a href="https://github.com/Xyntera/Octra-Wallet" target="_blank" rel="noreferrer noopener" style={{ color: 'var(--blue)' }}>GitHub</a> under GPL-2.0-or-later. You can read every network request the app makes in the code.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>6. Contact</h2>
            <p>If you have questions about privacy, open an issue on <a href="https://github.com/Xyntera/Octra-Wallet/issues" target="_blank" rel="noreferrer noopener" style={{ color: 'var(--blue)' }}>GitHub</a>.</p>
          </section>
        </div>
      </div>
    </main>
  );
}

import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  Download, ShieldCheck, Cpu,
  TrendingUp, Send, LockKeyhole, History, CreditCard, Coins,
  Fingerprint, Zap, Settings2, PackageCheck, Smartphone,
  Cable, FileText, Shield, GitPullRequest, Info, Activity, Hexagon, ArrowLeftRight,
  ShieldAlert, MoveHorizontal, FileClock, CircuitBoard, EyeOff,
} from 'lucide-react';
import FaqAccordion from '@/components/FaqAccordion';
import HeroVisual from '@/components/HeroVisual';
import RotatingWord from '@/components/RotatingWord';
import RevealObserver from '@/components/RevealObserver';
import JsonLd from '@/components/JsonLd';

export const metadata: Metadata = {
  title: 'Octra Wallet — Download | Native PVAC Crypto Wallet for Octra Network',
  description:
    'Download Octra Wallet — the free, open-source wallet for Octra (OCT) cryptocurrency on Android, Windows, macOS and Linux. Native PVAC privacy operations and privacy computations, live portfolio tracking, multi-wallet support, encrypted balances, and the first mobile Circles viewer.',
  alternates: { canonical: 'https://octrawallet.com/' },
};

const APK_URL =
  'https://github.com/Xyntera/Octra-Wallet/releases/download/v1.4.1/Octra-Wallet-v1.4.1-android.apk';

const DESKTOP_DOWNLOADS = [
  { label: 'Windows', url: 'https://github.com/Xyntera/Octra-Wallet/releases/download/v1.4.1/Octra-Wallet-v1.4.1-windows-x64-Setup.exe' },
  { label: 'macOS', url: 'https://github.com/Xyntera/Octra-Wallet/releases/download/v1.4.1/Octra-Wallet-v1.4.1-macos-arm64.dmg' },
  { label: 'Linux', url: 'https://github.com/Xyntera/Octra-Wallet/releases/download/v1.4.1/Octra-Wallet-v1.4.1-linux-x64.deb' },
];

const BETA_TAG = 'v1.5.0-beta.4';
const BETA_BASE =
  'https://github.com/Xyntera/Octra-Wallet/releases/download/' + BETA_TAG;
const BETA_RELEASE_PAGE =
  'https://github.com/Xyntera/Octra-Wallet/releases/tag/' + BETA_TAG;
const BETA_WALLET_DOWNLOADS = [
  { label: 'Android APK', url: BETA_BASE + '/Octra-Wallet-' + BETA_TAG + '-android.apk' },
  { label: 'Windows', url: BETA_BASE + '/Octra-Wallet-' + BETA_TAG + '-windows-x64-Setup.exe' },
  { label: 'macOS', url: BETA_BASE + '/Octra-Wallet-' + BETA_TAG + '-macos-arm64.dmg' },
  { label: 'Linux', url: BETA_BASE + '/Octra-Wallet-' + BETA_TAG + '-linux-x64.deb' },
];
const BETA_STUDIO_DOWNLOADS = [
  { label: 'Windows', url: BETA_BASE + '/OctraStudio-' + BETA_TAG + '-windows-x64-Setup.exe' },
  { label: 'macOS', url: BETA_BASE + '/OctraStudio-' + BETA_TAG + '-macos-arm64.dmg' },
  { label: 'Linux', url: BETA_BASE + '/OctraStudio-' + BETA_TAG + '-linux-x64.deb' },
];

const faqs = [
  { q: 'What is Octra Wallet?', a: 'Octra Wallet is a free, open-source wallet for the Octra (OCT) cryptocurrency network, on Android and desktop (Windows, macOS, Linux). It bundles native PVAC privacy libraries directly in the app so all privacy operations run locally — no server needed.' },
  { q: 'How do I install Octra Wallet on Android?', a: 'Download the APK from GitHub Releases. In Settings → Apps → Special app access → Install unknown apps, enable it for your browser or Files app. Open the APK and tap Install. Requires Android 6.0+.' },
  { q: 'What is PVAC and why does it matter?', a: "PVAC (Private Value and Computation) is Octra's on-chain privacy system. It lets you encrypt OCT into a private shielded balance and send stealth transfers that only the recipient can discover. Octra Wallet runs PVAC proofs natively on your phone — no cloud, no server." },
  { q: 'What are privacy computations?', a: "Privacy computations are programs working on encrypted values instead of exposed ones. Octra is an HFHE network with public and encrypted state side by side, so a value does not have to be revealed to be used: balances can be checked, transfers validated, and Circles — Octra's HFHE programs — are built to run on private state. In the wallet, every PVAC proof behind those computations is generated on your device by the native library inside the app." },
  { q: 'Is Octra Wallet safe? Who holds my keys?', a: 'Fully non-custodial. Your private keys and seed phrase never leave your device. They are stored in Android\'s encrypted secure storage. The full source is auditable on GitHub and every APK is built by public CI.' },
  { q: 'What are Circles?', a: 'Circles are Octra\'s private app spaces (oct:// resources). Octra Wallet v1.4.0 adds the first mobile Circles viewer: paste or scan a circle id to inspect its public identity and program info — read-only, directly from the node.' },
  { q: 'Does Octra Wallet work on both mainnet and devnet?', a: 'Yes. The wallet ships a dual-profile PVAC core: mainnet and devnet currently run different node generations and need different PVAC key formats, and the app automatically routes each privacy operation to the right profile when you switch networks.' },
  { q: 'Does Octra Wallet support multiple wallets?', a: 'Yes — create, import, or add watch-only wallets. Each has its own name, colour, and history. Switching is instant and all data is scoped to the active wallet.' },
  { q: 'What is the Portfolio tab?', a: 'Added in v1.2.0. It shows your total OCT holdings in USD at the live CoinGecko price, an interactive 7-day OCT/USD chart, 24h change badge, and individual wallet USD breakdowns.' },
  { q: 'Which Android versions are supported?', a: 'Android 6.0 (API 23) and above. The APK ships as arm64-v8a + x86_64 fat binary — covering virtually all modern Android phones and tablets.' },
  { q: 'How do I back up my wallet?', a: 'Tap the menu icon (top-right) on the Home tab → Export. Copy your private key or 12-word seed phrase and store it offline. There is no recovery option if you lose it.' },
  { q: 'Will Octra Wallet be on the Google Play Store?', a: 'Play Store distribution is planned. For now, sideload the APK from GitHub Releases. It is signed, CI-built, and production-ready.' },
];

const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': 'https://octrawallet.com/#website', url: 'https://octrawallet.com/', name: 'Octra Wallet', publisher: { '@id': 'https://octrawallet.com/#organization' } },
    { '@type': 'Organization', '@id': 'https://octrawallet.com/#organization', name: 'Octra Wallet', url: 'https://octrawallet.com/', sameAs: ['https://github.com/Xyntera/Octra-Wallet'] },
    { '@type': 'SoftwareApplication', name: 'Octra Wallet', operatingSystem: 'Android 6.0+, Windows 10+, macOS 11+, Linux', applicationCategory: 'FinanceApplication', softwareVersion: '1.4.1', downloadUrl: APK_URL, url: 'https://octrawallet.com/', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, aggregateRating: { '@type': 'AggregateRating', ratingValue: '5', ratingCount: '1', bestRating: '5' } },
    { '@type': 'FAQPage', mainEntity: faqs.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ],
};

export default function HomePage() {
  return (
    <>
      <JsonLd schema={schema} />
      <main id="top">

        {/* ── Hero ── */}
        <section className="hero section-shell" aria-labelledby="hero-heading">
          <div className="hero-poster">
            <div className="hero-copy">
              <span className="eyebrow">Free · Open-source · Android &amp; Desktop · v1.4.1</span>
              <h1 id="hero-heading">The Octra Wallet.<br />Private <RotatingWord />.<br />Yours forever.</h1>
              <p className="hero-lede">
                The wallet that runs <strong>native PVAC privacy operations</strong> fully
                on-device — encrypted balances, stealth transfers, and programs that compute
                on private values. Your keys and your amounts never pass through a server.
              </p>
              <div className="hero-actions">
                <a className="button button-primary" href={APK_URL} target="_blank" rel="noreferrer noopener"
                  aria-label="Download Octra Wallet v1.4.1 APK for Android">
                  <Download aria-hidden="true" />
                  Download v1.4.1 — Free
                </a>
              </div>
              <div className="release-strip">
                <span className="badge badge-green">Latest</span>
                <span className="mono">v1.4.1</span>
                <span className="sep">·</span>
                <span>Android 6.0+</span>
                <span className="sep">·</span>
                <span>Windows · macOS · Linux</span>
                <span className="sep">·</span>
                <span>GPL-2.0</span>
              </div>
            </div>

            <HeroVisual />
          </div>
        </section>

        {/* ── Values ── */}
        <section className="values section-shell reveal" aria-label="What Octra Wallet stands for">
          {[
            { word: 'Private', gloss: 'Balances and amounts only you can read.' },
            { word: 'Simple', gloss: 'Plain words, one clear action per screen.' },
            { word: 'Secure', gloss: 'Keys generated and kept on your device.' },
            { word: 'Fast', gloss: 'Proofs computed locally in seconds.' },
            { word: 'Yours', gloss: 'Non-custodial. No account, no lock-in.' },
          ].map(({ word, gloss }) => (
            <div className="value-item" key={word}>
              <strong>{word}</strong>
              <span>{gloss}</span>
            </div>
          ))}
        </section>

        {/* ── Metrics ── */}
        <section className="metrics section-shell" aria-label="Key features">
          <article className="metric-card reveal">
            <Cpu className="metric-icon" aria-hidden="true" />
            <strong>On-device PVAC</strong>
            <p>All privacy proofs run in a native C++ library bundled inside the APK — nothing sent to a server.</p>
          </article>
          <article className="metric-card reveal" style={{ animationDelay: '.08s' }}>
            <TrendingUp className="metric-icon" aria-hidden="true" />
            <strong>Live Portfolio</strong>
            <p>Real-time OCT/USD price, 7-day interactive chart, and per-wallet dollar breakdown.</p>
          </article>
          <article className="metric-card reveal" style={{ animationDelay: '.16s' }}>
            <ShieldCheck className="metric-icon" aria-hidden="true" />
            <strong>Fully Auditable</strong>
            <p>GPL-2.0 source code, reproducible GitHub Actions builds, and public CI logs for every release.</p>
          </article>
        </section>

        {/* ── Screenshots ── */}
        <section className="section-shell screenshots-section reveal" id="screenshots" aria-labelledby="ss-heading">
          <div className="section-heading">
            <span className="eyebrow">App screenshots</span>
            <h2 id="ss-heading">Every screen, as it really looks.</h2>
            <p>Real screenshots from the production APK — not mockups.</p>
          </div>
          <div className="screenshots-outer">
            <div className="screenshots-scroll" role="list" aria-label="App screenshots">
              {[
                { src: '/assets/ss-home.jpg', alt: 'Octra Wallet Home screen: 1139 OCT public balance, 137 OCT private balance, Send Receive Encrypt Decrypt action buttons', label: 'Home' },
                { src: '/assets/ss-portfolio.jpg', alt: 'Portfolio tab: $89.14 total value, +34.48% 24h change, 7-day OCT/USD price chart, wallet breakdown', label: 'Portfolio', isNew: true },
                { src: '/assets/ss-history.jpg', alt: 'Transaction history: OCT transfers, stealth claims, decrypt operations with amounts', label: 'History' },
                { src: '/assets/ss-private-send.jpg', alt: 'Private Send sheet: stealth transfer with recipient address and OCT amount fields', label: 'Private Send' },
                { src: '/assets/ss-wallets.jpg', alt: 'Multi-wallet selector: Wallet 1 and Wallet 2 with add wallet option', label: 'Wallets' },
              ].map(({ src, alt, label, isNew }) => (
                <div className="screenshot-item" role="listitem" key={src}>
                  <div className="ss-phone">
                    <div className="ss-notch" aria-hidden="true" />
                    <Image src={src} alt={alt} loading="lazy" width={200} height={422} />
                  </div>
                  <span className={`ss-label${isNew ? ' ss-new' : ''}`}>
                    {label}
                    {isNew && <span className="badge badge-blue">New</span>}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <p className="scroll-hint" aria-live="polite">
            <MoveHorizontal className="icon-sm" aria-hidden="true" />
            <span>Swipe to see more screens</span>
          </p>
        </section>

        {/* ── Features ── */}
        <section className="section-shell split-section tx-band reveal" id="features" aria-labelledby="features-heading">
          <div className="section-intro">
            <span className="eyebrow">Wallet features</span>
            <h2 id="features-heading">Everything you need for Octra.</h2>
            <p>Built from the ground up for real day-to-day usage on the Octra network.</p>
          </div>
          <div className="feature-grid">
            {[
              { Icon: Send, title: 'Public & bulk transfers', desc: 'Sign and submit OCT transfers directly from Flutter. Batch up to 5 recipients with correct sequential nonces in one flow.' },
              { Icon: LockKeyhole, title: 'PVAC privacy operations', desc: 'Register your PVAC key, encrypt public OCT to private balance, decrypt back, send stealth transfers, scan outputs, and claim — all on-device. A dual-profile core keeps privacy working on both mainnet and devnet.', delay: '.05s' },
              { Icon: Hexagon, title: 'Circles viewer', desc: 'The first Circles view on mobile: paste or scan a circle id or oct:// URI to inspect a circle\'s public identity, program info, and objects — read-only, straight from the node.', isBlue: true, badge: 'New in v1.4.0', delay: '.07s' },
              { Icon: TrendingUp, title: 'Portfolio tab', desc: 'Live OCT/USD price from CoinGecko, interactive 7-day chart, 24h change indicator, and a per-wallet USD breakdown updated on every refresh.', isBlue: true, delay: '.10s' },
              { Icon: History, title: 'Full transaction history', desc: 'OctraScan-backed history scoped to the active wallet — transfers in and out, stealth claims, encrypt/decrypt ops, with one-tap explorer links.', delay: '.15s' },
              { Icon: CreditCard, title: 'Multi-wallet management', desc: 'Create HD wallets with derived accounts, import by seed phrase or private key, add watch-only addresses, rename, assign colours, export, and switch instantly.', delay: '.20s' },
              { Icon: ArrowLeftRight, title: 'Built-in Exchange', desc: 'Swap OCT on the integrated DEX and bridge OCT to wrapped OCT (wOCT) without leaving the wallet — live quotes, price-impact checks, and a contacts address book for repeat sends.', badge: 'New in v1.3.0', delay: '.22s' },
              { Icon: Coins, title: 'Custom tokens', desc: 'Import any Octra token by contract address, view live balances, send token transfers, and swipe to remove tokens you no longer need.', delay: '.25s' },
              { Icon: Fingerprint, title: 'PIN & biometric security', desc: 'Brand-matched lock screen with a 4-digit PIN, optional fingerprint or face unlock, configurable auto-lock, and brute-force lockout with seed-phrase recovery.', delay: '.30s' },
              { Icon: Zap, title: 'Dynamic fees', desc: 'Recommended fee fetched per operation type before every submit — always paying the right amount, never overpaying.', delay: '.35s' },
            ].map(({ Icon, title, desc, delay, isBlue, badge }) => (
              <article className="feature-card reveal" key={title} style={delay ? { animationDelay: delay } : undefined}>
                <div className={`feature-icon-wrap${isBlue ? ' blue' : ''}`} aria-hidden="true">
                  <Icon />
                </div>
                <h3>{title}{badge && <> <span className="badge badge-blue">{badge}</span></>}</h3>
                <p>{desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ── Privacy Computations ── */}
        <section className="pc-room reveal" id="privacy-computations" aria-labelledby="pc-heading">
          <div className="section-shell">
            <div className="section-heading centered">
              <span className="eyebrow">Privacy Computations</span>
              <h2 id="pc-heading">Programs that compute on secrets.</h2>
              <p>
                PVAC stands for Private Value <em>and Computation</em>. Most wallets hide a
                balance. Octra goes further: values stay encrypted while they are being
                used, so a program can check, move and work on them without ever seeing them.
              </p>
            </div>

            <div className="pc-flow" aria-label="How a privacy computation flows: a value is encrypted, a program computes on the encrypted value, and only the owner can reveal the result">
              {[
                { Icon: Coins, title: 'Your value', sub: 'A balance, an amount, a state' },
                { Icon: LockKeyhole, title: 'Encrypted', sub: 'Sealed with your PVAC key' },
                { Icon: CircuitBoard, title: 'Computed on', sub: 'Programs run on the ciphertext' },
                { Icon: EyeOff, title: 'Revealed to you only', sub: 'Nobody else sees the result' },
              ].map(({ Icon, title, sub }, i) => (
                <div className="pc-flow-item" key={title}>
                  <div className="pc-flow-box">
                    <Icon aria-hidden="true" />
                    <strong>{title}</strong>
                    <span>{sub}</span>
                  </div>
                  {i < 3 && <div className="pc-flow-arrow" aria-hidden="true" />}
                </div>
              ))}
            </div>

            <div className="pc-grid">
              {[
                { Icon: Cpu, tag: 'On-device', title: 'Proofs computed on your phone', desc: 'Every PVAC proof is generated by the native library inside the app — one to five seconds on a modern phone, with no server round-trip and no key ever leaving the device.' },
                { Icon: LockKeyhole, tag: 'PVAC', title: 'Encrypted while in use', desc: 'Encrypt, decrypt, stealth send, scan and claim all work on ciphertext. Amounts and recipients are not exposed on-chain for anyone to read while the computation runs.' },
                { Icon: Hexagon, tag: 'Circles · HFHE', title: 'Programs on private state', desc: 'Octra is an HFHE network — public and encrypted state side by side. Circles are its programs, built to run on encrypted state. View them on mobile today, and build them with OctraStudio.' },
              ].map(({ Icon, tag, title, desc }) => (
                <article className="pc-card reveal" key={title}>
                  <div className="feature-icon-wrap" aria-hidden="true"><Icon /></div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                  <span className="pc-tag">{tag}</span>
                </article>
              ))}
            </div>

            <p className="pc-note">
              A value does not have to be revealed to be used. That is the whole idea —
              and it runs on the phone in your pocket, not on a server you have to trust.
            </p>
          </div>
        </section>

        {/* ── Install ── */}
        <section className="section-shell install-section reveal" id="install" aria-labelledby="install-heading">
          <div className="section-heading centered">
            <span className="eyebrow">Installation guide</span>
            <h2 id="install-heading">Install Octra Wallet in 3 steps.</h2>
            <p>No app store required. Sideload in under a minute on any Android 6.0+ device.</p>
          </div>
          <div className="steps">
            <article className="step-card reveal">
              <div className="step-num-big" aria-hidden="true">1</div>
              <div className="feature-icon-wrap" aria-hidden="true"><Download /></div>
              <h3>Download the APK</h3>
              <p>Tap the button below to download <span className="mono">Octra-Wallet-v1.4.1-android.apk</span> directly from GitHub Releases.</p>
              <a className="button button-primary" href={APK_URL} target="_blank" rel="noreferrer noopener" style={{ marginTop: 'auto' }}>
                <Download aria-hidden="true" />
                Download APK
              </a>
            </article>
            <article className="step-card reveal" style={{ animationDelay: '.1s' }}>
              <div className="step-num-big" aria-hidden="true">2</div>
              <div className="feature-icon-wrap" aria-hidden="true"><Settings2 /></div>
              <h3>Allow unknown apps</h3>
              <p>On Android: <strong>Settings → Apps → Special app access → Install unknown apps</strong> — enable for your browser or Files app.</p>
            </article>
            <article className="step-card reveal" style={{ animationDelay: '.2s' }}>
              <div className="step-num-big" aria-hidden="true">3</div>
              <div className="feature-icon-wrap" aria-hidden="true"><PackageCheck /></div>
              <h3>Open &amp; install</h3>
              <p>Open the downloaded APK from your notification or file manager and tap <strong>Install</strong>. Launch Octra Wallet and create or import your wallet.</p>
            </article>
          </div>
        </section>

        {/* ── Architecture ── */}
        <section className="architecture section-shell reveal" id="architecture" aria-labelledby="arch-heading">
          <div className="section-heading centered">
            <span className="eyebrow">Architecture</span>
            <h2 id="arch-heading">No server. No custodian. No compromise.</h2>
            <p>Flutter owns the interface. Native libraries own the crypto. Long PVAC operations run in background isolates so the UI never freezes.</p>
          </div>
          <div className="pipeline">
            <article className="pipeline-step reveal">
              <span className="step-num">01</span>
              <div className="feature-icon-wrap small" aria-hidden="true"><Smartphone /></div>
              <h3>Flutter UI</h3>
              <p>Wallet state, screens, portfolio, history, QR flows, and all user confirmations.</p>
            </article>
            <div className="pipeline-arrow" aria-hidden="true" />
            <article className="pipeline-step reveal" style={{ animationDelay: '.1s' }}>
              <span className="step-num">02</span>
              <div className="feature-icon-wrap small" aria-hidden="true"><Cable /></div>
              <h3>Dart FFI bridge</h3>
              <p>Stable JSON command surface between Dart and native C++. Runs in a serialized background isolate.</p>
            </article>
            <div className="pipeline-arrow" aria-hidden="true" />
            <article className="pipeline-step reveal" style={{ animationDelay: '.2s' }}>
              <span className="step-num">03</span>
              <div className="feature-icon-wrap small" aria-hidden="true"><Cpu /></div>
              <h3>Native PVAC</h3>
              <p>Vendored C++ PVAC backend packaged as <span className="mono">liboctra_core.so</span> — runs 100% on device.</p>
            </article>
          </div>
        </section>

        {/* ── Security ── */}
        <section className="section-shell proof-section reveal" id="security" aria-labelledby="security-heading">
          <div className="proof-panel">
            <span className="eyebrow">Open-source security</span>
            <h2 id="security-heading">Inspect every line of code.</h2>
            <p>The full Flutter source, native C++ bridge, and vendored PVAC backend are published on GitHub. Every release APK is produced by a public GitHub Actions workflow — no secret build servers.</p>
            <div className="proof-links" role="list">
              <a href="https://github.com/Xyntera/Octra-Wallet/blob/main/LICENSE" target="_blank" rel="noreferrer noopener" role="listitem"><FileText className="icon-sm" aria-hidden="true" /> License</a>
              <a href="https://github.com/Xyntera/Octra-Wallet/blob/main/SECURITY.md" target="_blank" rel="noreferrer noopener" role="listitem"><Shield className="icon-sm" aria-hidden="true" /> Security policy</a>
              <a href="https://github.com/Xyntera/Octra-Wallet/blob/main/CONTRIBUTING.md" target="_blank" rel="noreferrer noopener" role="listitem"><GitPullRequest className="icon-sm" aria-hidden="true" /> Contributing</a>
              <a href="https://github.com/Xyntera/Octra-Wallet/blob/main/NOTICE.md" target="_blank" rel="noreferrer noopener" role="listitem"><Info className="icon-sm" aria-hidden="true" /> Notices</a>
              <a href="https://github.com/Xyntera/Octra-Wallet/actions" target="_blank" rel="noreferrer noopener" role="listitem"><Activity className="icon-sm" aria-hidden="true" /> CI runs</a>
            </div>
          </div>
          <div className="warning-panel reveal">
            <div className="warning-icon-wrap" aria-hidden="true"><ShieldAlert /></div>
            <h3>Non-custodial warning</h3>
            <p>You hold your own private keys. Nobody — not the developer, not any server — can recover a lost seed phrase. Test with small amounts first.</p>
          </div>
        </section>

        {/* ── Trust strip: verifiable numbers, after the product ── */}
        <section className="trust-strip section-shell reveal" aria-label="Verifiable facts">
          {[
            { stat: '0', label: 'servers hold your keys, proofs or amounts' },
            { stat: '100%', label: 'of PVAC proofs computed on your device' },
            { stat: 'GPL-2.0', label: 'open source — every line auditable' },
            { stat: 'CI-built', label: 'every release APK, in public GitHub Actions' },
            { stat: '6.0+', label: 'Android supported, API 23 and up' },
          ].map(({ stat, label }) => (
            <div className="trust-stat" key={label}>
              <strong>{stat}</strong>
              <span>{label}</span>
            </div>
          ))}
        </section>

        {/* ── FAQ ── */}
        <section className="section-shell faq-section tx-band reveal" id="faq" aria-labelledby="faq-heading">
          <div className="section-heading centered">
            <span className="eyebrow">FAQ</span>
            <h2 id="faq-heading">Frequently asked questions.</h2>
          </div>
          <FaqAccordion items={faqs} />
          <p style={{ textAlign: 'center', marginTop: '24px' }}>
            <Link href="/faq" style={{ color: 'var(--blue)', fontWeight: 700, fontSize: '0.9rem' }}>
              View all FAQs →
            </Link>
          </p>
        </section>

        {/* ── Download CTA ── */}
        <section className="download-section section-shell reveal" id="download" aria-labelledby="download-heading">
          <div className="download-inner">
            <div className="download-copy">
              <span className="eyebrow">Free download · No account needed</span>
              <h2 id="download-heading">Get Octra Wallet for Android.</h2>
              <p>CI-built and verified to include <span className="mono">liboctra_core.so</span>, <span className="mono">libcrypto.so</span>, and <span className="mono">libc++_shared.so</span>. Minimum Android 6.0 (API 23).</p>
            </div>
            <div className="download-actions">
              <a className="button button-primary button-xl" href={APK_URL} target="_blank" rel="noreferrer noopener" aria-label="Download Octra Wallet v1.4.1 APK">
                <PackageCheck aria-hidden="true" />
                Download v1.4.1 APK
              </a>
              <a className="button button-ghost" href="https://github.com/Xyntera/Octra-Wallet/releases/latest" target="_blank" rel="noreferrer noopener">
                <FileClock aria-hidden="true" />
                Release notes
              </a>
              <p className="download-note">Enable <em>Install unknown apps</em> in Android settings before installing.</p>
              <p className="download-note">
                Also on desktop:{' '}
                {DESKTOP_DOWNLOADS.map(({ label, url }, i) => (
                  <span key={label}>
                    {i > 0 && ' · '}
                    <a href={url} target="_blank" rel="noreferrer noopener" style={{ color: 'var(--blue)', fontWeight: 700 }}>{label}</a>
                  </span>
                ))}
              </p>
            </div>
          </div>
        </section>

        {/* ── Beta: wallet beta + OctraStudio ── */}
        <section className="download-section section-shell reveal" id="beta" aria-labelledby="beta-heading">
          <div className="download-inner">
            <div className="download-copy">
              <span className="eyebrow">Beta · Pre-release</span>
              <h2 id="beta-heading">Try the beta — and meet OctraStudio.</h2>
              <p>
                <strong>Octra Wallet v1.5.0-beta.4</strong> fixes the Windows circle
                browser and adds the bridge back (wOCT → OCT) with burn tracking, on
                top of beta.1's Circles finish, passcode vault, watch-only wallets
                and encrypted backups.{' '}
                <strong>OctraStudio v1.1.0-beta.3</strong> makes every surface one
                design: the Wallet tab, Developer Tools, Circle Studio and Circle
                Manager are rebuilt natively in the workbench language, on top of
                the fixed editor — plus a 31-tool AI agent with permission gates
                that can build, publish circles and transact under your approval,
                and a connection for Muse in your chat.
              </p>
            </div>
            <div className="download-actions">
              <p className="download-note">
                Wallet beta:{' '}
                {BETA_WALLET_DOWNLOADS.map(({ label, url }, i) => (
                  <span key={label}>
                    {i > 0 && ' · '}
                    <a href={url} target="_blank" rel="noreferrer noopener" style={{ color: 'var(--blue)', fontWeight: 700 }}>{label}</a>
                  </span>
                ))}
              </p>
              <p className="download-note">
                OctraStudio (desktop):{' '}
                {BETA_STUDIO_DOWNLOADS.map(({ label, url }, i) => (
                  <span key={label}>
                    {i > 0 && ' · '}
                    <a href={url} target="_blank" rel="noreferrer noopener" style={{ color: 'var(--blue)', fontWeight: 700 }}>{label}</a>
                  </span>
                ))}
              </p>
              <a className="button button-ghost" href={BETA_RELEASE_PAGE} target="_blank" rel="noreferrer noopener">
                <FileClock aria-hidden="true" />
                Beta release page — all files + checksums
              </a>
              <Link className="button button-ghost" href="/studio">
                Explore OctraStudio
              </Link>
              <p className="download-note">Beta builds are for testing — devnet recommended. The stable release above remains the official app.</p>
            </div>
          </div>
        </section>

      </main>
    </>
  );
}

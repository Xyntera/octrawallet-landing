import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  Download, ShieldCheck, Cpu,
  Send, LockKeyhole, Coins,
  Fingerprint, Zap, Settings2, PackageCheck, Smartphone,
  Cable, FileText, Shield, GitPullRequest, Info, Activity, Hexagon, ArrowLeftRight,
  ShieldAlert, CircuitBoard, EyeOff, Repeat, FileClock, Check, Monitor,
  type LucideIcon,
} from 'lucide-react';
import FaqAccordion from '@/components/FaqAccordion';
import HeroVisual from '@/components/HeroVisual';
import RevealObserver from '@/components/RevealObserver';
import CountUp from '@/components/CountUp';
import JsonLd from '@/components/JsonLd';
import SignatureMotion from '@/components/SignatureMotion';
import LivePrice from '@/components/LivePrice';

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
    { '@type': 'SoftwareApplication', name: 'Octra Wallet', operatingSystem: 'Android 6.0+, Windows 10+, macOS 11+, Linux', applicationCategory: 'FinanceApplication', softwareVersion: '1.4.1', downloadUrl: APK_URL, url: 'https://octrawallet.com/', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
    { '@type': 'FAQPage', mainEntity: faqs.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ],
};

/* ── Phantom-style carousel sections ────────────────────────────────
   Huge left-aligned heading, a small label above it, circular
   prev/next controls at the top-right, and a row of tall cards —
   pastel alternating with black — with the next card peeking in
   from the right edge. One sentence of title, one line of copy,
   and the visual filling the lower part of the card. */

type Slide = {
  title: string;
  desc: string;
  variant: 'cream' | 'yellow' | 'pink' | 'lav' | 'black';
  img?: { src: string; alt: string };
  motion?: { file: string; alt: string };
  Icon?: LucideIcon;
  badge?: string;
};

function SlideCard({ title, desc, variant, img, motion, Icon, badge }: Slide) {
  return (
    <article className={`ph-card ph-card--${variant}`}>
      <h3>
        {title}
        {badge && <span className="ph-card-badge">{badge}</span>}
      </h3>
      <p>{desc}</p>
      {motion ? (
        <div className="ph-card-sig">
          <SignatureMotion file={motion.file} alt={motion.alt} />
        </div>
      ) : img ? (
        <div className="ph-card-media">
          <div className="ph-device">
            <div className="ph-device-notch" aria-hidden="true" />
            <Image src={img.src} alt={img.alt} loading="lazy" width={200} height={422} sizes="200px" />
          </div>
        </div>
      ) : Icon ? (
        <div className="ph-card-visual" aria-hidden="true">
          <span className="ph-big-icon"><Icon /></span>
        </div>
      ) : null}
    </article>
  );
}

function CarouselSection({
  id, label, heading, slides,
}: {
  id: string; label: string; heading: string; slides: Slide[];
}) {
  return (
    <section className="ph-section mm-section reveal" id={id} aria-labelledby={`${id}-heading`}>
      <div className="section-shell">
        <span className="ph-label">{label}</span>
        <div className="ph-section-head">
          <h2 id={`${id}-heading`}>{heading}</h2>
        </div>
        <div className="mm-card-grid mg-stagger">
          {slides.map((s) => <SlideCard key={s.title} {...s} />)}
        </div>
      </div>
    </section>
  );
}

const WALLET_SLIDES: Slide[] = [
  {
    title: 'Your money, public and private.',
    desc: 'Public balance and PVAC-encrypted private balance side by side, with every action one tap away — the Home screen as it really looks.',
    variant: 'cream',
    img: { src: '/assets/ss-home.jpg', alt: 'Octra Wallet Home screen: 1139 OCT public balance, 137 OCT private balance, Send Receive Encrypt Decrypt action buttons' },
  },
  {
    title: 'A portfolio that keeps up.',
    desc: 'Live OCT/USD price from CoinGecko, an interactive 7-day chart, a 24h change indicator, and a per-wallet dollar breakdown on every refresh.',
    variant: 'lav',
    motion: { file: '03-portfolio.svg', alt: 'Animated illustration of a live portfolio with price chart and wallet breakdown' },
  },
  {
    title: 'History you can actually read.',
    desc: 'OctraScan-backed history scoped to the active wallet — transfers in and out, stealth claims, encrypt and decrypt operations, with one-tap explorer links.',
    variant: 'yellow',
    motion: { file: '11-history.svg', alt: 'Animated illustration of clear transaction history with public and private activity' },
  },
  {
    title: 'Every wallet, one tap away.',
    desc: 'HD wallets with derived accounts, watch-only addresses, names and colours. Create, import, export and switch instantly — data stays scoped to the active wallet.',
    variant: 'pink',
    motion: { file: '04-wallets.svg', alt: 'Animated illustration of switching between wallets, including watch-only accounts' },
  },
  {
    title: 'Send without showing.',
    desc: 'Stealth transfers composed and proven on your phone. The recipient is the only one who can find them.',
    variant: 'black',
    motion: { file: '02-stealth.svg', alt: 'Animated illustration of a stealth transfer from sender to recipient, sent privately' },
  },
];

const MOVE_SLIDES: Slide[] = [
  {
    title: 'Send to one, or five at once.',
    desc: 'Sign and submit OCT transfers directly from the app. Batch up to 5 recipients with correct sequential nonces in one flow.',
    variant: 'lav',
    motion: { file: '12-bulk.svg', alt: 'Animated illustration of batch sending to multiple recipients in one flow' },
  },
  {
    title: 'Swap without leaving.',
    desc: 'Swap OCT on the integrated DEX with live quotes and price-impact checks — and a contacts address book for the sends you repeat.',
    variant: 'cream',
    motion: { file: '05-swap.svg', alt: 'Animated illustration of exchanging OCT in one swap flow with a quote' },
    badge: 'New in v1.3.0',
  },
  {
    title: 'Bridge to wOCT, and back.',
    desc: 'Bridge OCT to wrapped OCT (wOCT) without leaving the wallet, and bridge back when you are ready.',
    variant: 'yellow',
    motion: { file: '06-bridge.svg', alt: 'Animated illustration of bridging OCT to wrapped OCT and back' },
  },
  {
    title: 'Any token, by address.',
    desc: 'Import any Octra token by contract address, view live balances, send token transfers, and swipe away the ones you no longer need.',
    variant: 'pink',
    Icon: Coins,
  },
  {
    title: 'The right fee, every time.',
    desc: 'The recommended fee is fetched per operation type before every submit — always paying the right amount, never overpaying.',
    variant: 'black',
    Icon: Zap,
  },
];

const SECURITY_SLIDES: Slide[] = [
  {
    title: 'Privacy operations, on-device.',
    desc: 'Register your PVAC key, encrypt public OCT to a private balance, decrypt back, send stealth transfers, scan outputs and claim — all on-device. A dual-profile core keeps privacy working on both mainnet and devnet.',
    variant: 'cream',
    motion: { file: '07-pvac.svg', alt: 'Animated illustration of the native PVAC core generating a proof on-device' },
  },
  {
    title: 'Locked to you alone.',
    desc: 'A brand-matched lock screen with a 4-digit PIN, optional fingerprint or face unlock, configurable auto-lock, and brute-force lockout with seed-phrase recovery.',
    variant: 'pink',
    Icon: Fingerprint,
  },
  {
    title: 'Circles, on mobile first.',
    desc: 'Paste or scan a circle id or oct:// URI to inspect a circle\'s public identity, program info and objects — read-only, straight from the node.',
    variant: 'yellow',
    motion: { file: '09-circles.svg', alt: 'Animated illustration of exploring Circles private programs and their objects' },
    badge: 'New in v1.4.0',
  },
  {
    title: 'Self-custodial means you control your funds.',
    desc: 'Your private keys and seed phrase never leave your device. They are stored in encrypted secure storage — we never have access.',
    variant: 'lav',
    motion: { file: '10-custody.svg', alt: 'Animated illustration of self-custody: only you hold the keys' },
  },
  {
    title: 'Inspect every line of code.',
    desc: 'The full Flutter source, native C++ bridge and vendored PVAC backend are published on GitHub. Every release APK is produced by a public GitHub Actions workflow — no secret build servers.',
    variant: 'cream',
    Icon: Shield,
  },
];

export default function HomePage() {
  return (
    <>
      <JsonLd schema={schema} />
      <main id="top" className="phantom-home mm-home">

        {/* ── Hero: one near-black poster card on the lavender field ── */}
        <section className="ph-hero section-shell" aria-labelledby="hero-heading">
          <div className="ph-hero-card">
            <div className="ph-drift" aria-hidden="true">
              <span className="ph-drift-1" />
              <span className="ph-drift-2" />
              <span className="ph-drift-3" />
            </div>
            <div className="ph-hero-copy">
              <span className="ph-eyebrow">Where your money stays private</span>
              <h1 id="hero-heading">
                <span className="h-mask"><span className="h-line">Your home for</span></span>
                <span className="h-mask"><span className="h-line"><em className="kinetic">private</em> balances,</span></span>
                <span className="h-mask"><span className="h-line">transfers, and</span></span>
                <span className="h-mask"><span className="h-line">computation.</span></span>
              </h1>
              <div className="ph-hero-actions">
                <a className="ph-cta" href={APK_URL} target="_blank" rel="noreferrer noopener"
                  aria-label="Download Octra Wallet v1.4.1 APK for Android">
                  <Smartphone aria-hidden="true" />
                  Download Octra Wallet
                </a>
              </div>
              <p className="ph-hero-meta">v1.4.1 · Free · Android &amp; Desktop</p>
              <LivePrice />
              <p className="ph-hero-alt"><a href="#download">On iPhone or desktop? See all downloads ↓</a></p>
            </div>

            <div className="ph-hero-visual">
              <HeroVisual />
            </div>
          </div>
        </section>

        {/* ── Ticker: MetaMask-code marquee (60s linear, duplicated
               list, edge fades, pauses on hover/focus) ── */}
        <div className="ct-ticker" aria-label="Octra Wallet facts">
          <div className="ct-ticker-track">
            {[0, 1].map((copy) => (
              <ul className="ct-ticker-list" key={copy} aria-hidden={copy === 1}>
                {[
                  'PVAC proofs on-device', 'Stealth transfers', 'Encrypted balances',
                  'Privacy computations', 'Circles viewer', 'No wallet server',
                  'Open source · GPL-2.0', 'Mainnet + devnet', 'Live portfolio',
                ].map((fact) => (
                  <li className="ct-ticker-item" key={fact}>{fact}</li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        {/* ── Values: the one-word row ── */}
        <section className="ph-values section-shell reveal mg-stagger" aria-label="What Octra Wallet stands for">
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

        {/* ── Carousel 1: the wallet ── */}
        <CarouselSection
          id="features"
          label="Wallet"
          heading="Everything you need for Octra."
          slides={WALLET_SLIDES}
        />

        {/* ── Carousel 2: move money ── */}
        <CarouselSection
          id="move-money"
          label="Move Money"
          heading="Send, swap, and bridge."
          slides={MOVE_SLIDES}
        />

        {/* ── Security: the deep-purple room, with Privacy Computations ── */}
        <section className="ph-room reveal" id="security" aria-labelledby="security-heading">
          <div className="section-shell">
            <span className="ph-label">Your security</span>
            <div className="ph-section-head">
              <h2 id="security-heading">Controlled by you, secured by us.</h2>
            </div>
          </div>
          <div className="section-shell">
            <div className="mm-card-grid mg-stagger">
              {SECURITY_SLIDES.map((s) => <SlideCard key={s.title} {...s} />)}
            </div>
          </div>

          <div className="section-shell">
            <div className="proof-links" role="list">
              <a href="https://github.com/Xyntera/Octra-Wallet/blob/main/LICENSE" target="_blank" rel="noreferrer noopener" role="listitem"><FileText className="icon-sm" aria-hidden="true" /> License</a>
              <a href="https://github.com/Xyntera/Octra-Wallet/blob/main/SECURITY.md" target="_blank" rel="noreferrer noopener" role="listitem"><Shield className="icon-sm" aria-hidden="true" /> Security policy</a>
              <a href="https://github.com/Xyntera/Octra-Wallet/blob/main/CONTRIBUTING.md" target="_blank" rel="noreferrer noopener" role="listitem"><GitPullRequest className="icon-sm" aria-hidden="true" /> Contributing</a>
              <a href="https://github.com/Xyntera/Octra-Wallet/blob/main/NOTICE.md" target="_blank" rel="noreferrer noopener" role="listitem"><Info className="icon-sm" aria-hidden="true" /> Notices</a>
              <a href="https://github.com/Xyntera/Octra-Wallet/actions" target="_blank" rel="noreferrer noopener" role="listitem"><Activity className="icon-sm" aria-hidden="true" /> CI runs</a>
            </div>

            {/* Privacy Computations, inside the dark room */}
            <div className="ph-pc" id="privacy-computations">
              <div className="section-heading centered">
                <span className="eyebrow">Privacy Computations</span>
                <h2 id="pc-heading">Programs that compute on secrets.</h2>
                <p>
                  PVAC stands for Private Value <em>and Computation</em>. Most wallets hide a
                  balance. Octra goes further: values stay encrypted while they are being
                  used, so a program can check, move and work on them without ever seeing them.
                </p>
              </div>

              <div className="pc-panel">
                <div className="pc-panel-head" aria-hidden="true">
                  <span className="pc-panel-dots"><i /><i /><i /></span>
                  <span className="pc-panel-title">PVAC · privacy computation</span>
                  <span className="pc-panel-status"><i /> On-device</span>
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
                      <span className="pc-flow-step" aria-hidden="true">0{i + 1}</span>
                      <span className="pc-flow-check" aria-hidden="true"><Check /></span>
                      <Icon aria-hidden="true" />
                      <strong>{title}</strong>
                      <span>{sub}</span>
                    </div>
                    {i < 3 && <div className="pc-flow-arrow" aria-hidden="true" />}
                  </div>
                ))}
              </div>
              </div>

              <div className="pc-sig reveal">
                <SignatureMotion file="08-encrypted-compute.svg" alt="Animated illustration of computation on encrypted values: use it without revealing it" />
              </div>
              <div className="pc-grid mg-stagger">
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

            <div className="ph-warning">
              <div className="warning-icon-wrap" aria-hidden="true"><ShieldAlert /></div>
              <div>
                <h3>Non-custodial warning</h3>
                <p>You hold your own private keys. Nobody — not the developer, not any server — can recover a lost seed phrase. Test with small amounts first.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Install ── */}
        <section className="section-shell install-section reveal" id="install" aria-labelledby="install-heading">
          <div className="section-heading centered">
            <span className="eyebrow">Installation guide</span>
            <h2 id="install-heading">Install Octra Wallet in 3 steps.</h2>
            <p>No app store required. Sideload in under a minute on any Android 6.0+ device.</p>
          </div>
          <div className="steps mg-stagger">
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
          <div className="pipeline mg-stagger">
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

        {/* ── Trust: MetaMask-format quantified strip, after the product ── */}
        <section className="ph-trust section-shell reveal" aria-label="Verifiable facts">
          <div className="ct-trust-strip mg-stagger">
            <div className="ct-trust-stat"><CountUp value={0} /><span>servers hold your keys</span></div>
            <div className="ct-trust-stat"><CountUp value={100} suffix="%" /><span>of PVAC proofs on-device</span></div>
            <div className="ct-trust-stat"><strong>GPL-2.0</strong><span>open-source licence</span></div>
            <div className="ct-trust-stat"><strong>CI-built</strong><span>every release, in public</span></div>
            <div className="ct-trust-stat"><CountUp value={6} suffix=".0+" /><span>Android supported</span></div>
          </div>
        </section>

        {/* ── FAQ ── */}
        <section className="section-shell faq-section reveal" id="faq" aria-labelledby="faq-heading">
          <div className="section-heading centered">
            <span className="eyebrow">FAQ</span>
            <h2 id="faq-heading">Frequently asked questions.</h2>
          </div>
          <FaqAccordion items={faqs} />
          <p style={{ textAlign: 'center', marginTop: '24px' }}>
            <Link href="/faq" className="ph-link" style={{ fontWeight: 700, fontSize: '0.9rem' }}>
              View all FAQs →
            </Link>
          </p>
        </section>

        {/* ── Closing: huge centred lines + one pill ── */}
        <section className="ph-closing section-shell reveal" id="download" aria-labelledby="download-heading">
          <div className="ph-closing-card">
            <h2 id="download-heading">
              Get started.<br />
              Download Octra Wallet.
            </h2>
            <div className="ph-hero-actions">
              <a className="ph-cta ph-cta--white" href={APK_URL} target="_blank" rel="noreferrer noopener" aria-label="Download Octra Wallet v1.4.1 APK">
                <Download aria-hidden="true" />
                Download v1.4.1 APK
              </a>
            </div>
            <p className="ph-closing-note">
              CI-built and verified to include <span className="mono">liboctra_core.so</span>,{' '}
              <span className="mono">libcrypto.so</span> and <span className="mono">libc++_shared.so</span>.
              Minimum Android 6.0 (API 23). Enable <em>Install unknown apps</em> before installing.
            </p>
            <div className="pm-download" aria-label="Download options">
              <div className="pm-download-head">
                <span className="pm-download-version">v1.4.1</span>
                <span>Stable release · Free · Open source</span>
              </div>
              <div className="pm-download-grid mg-stagger">
                <a className="pm-download-row pm-download-row--primary" href={APK_URL} target="_blank" rel="noreferrer noopener">
                  <span className="pm-download-icon" aria-hidden="true"><Smartphone /></span>
                  <span className="pm-download-text"><strong>Android</strong><span>APK · Android 6.0+</span></span>
                  <Download aria-hidden="true" />
                </a>
                {DESKTOP_DOWNLOADS.map(({ label, url }) => (
                  <a className="pm-download-row" key={label} href={url} target="_blank" rel="noreferrer noopener">
                    <span className="pm-download-icon" aria-hidden="true"><Monitor /></span>
                    <span className="pm-download-text"><strong>{label}</strong><span>Desktop app</span></span>
                    <Download aria-hidden="true" />
                  </a>
                ))}
              </div>
              <p className="pm-download-foot">
                Signed, CI-built releases from GitHub.{' '}
                <a href="https://github.com/Xyntera/Octra-Wallet/releases/latest" target="_blank" rel="noreferrer noopener">Release notes</a>
              </p>
            </div>
          </div>
        </section>

        {/* ── Beta: wallet beta + OctraStudio ── */}
        <section className="section-shell reveal" id="beta" aria-labelledby="beta-heading" style={{ paddingBottom: '96px' }}>
          <div className="ph-beta-card">
            <div className="ph-beta-copy">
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
            <div className="ph-beta-actions">
              <p className="ph-beta-note">
                Wallet beta:{' '}
                {BETA_WALLET_DOWNLOADS.map(({ label, url }, i) => (
                  <span key={label}>
                    {i > 0 && ' · '}
                    <a className="ph-link" href={url} target="_blank" rel="noreferrer noopener">{label}</a>
                  </span>
                ))}
              </p>
              <p className="ph-beta-note">
                OctraStudio (desktop):{' '}
                {BETA_STUDIO_DOWNLOADS.map(({ label, url }, i) => (
                  <span key={label}>
                    {i > 0 && ' · '}
                    <a className="ph-link" href={url} target="_blank" rel="noreferrer noopener">{label}</a>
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
              <p className="ph-beta-note">Beta builds are for testing — devnet recommended. The stable release above remains the official app.</p>
            </div>
          </div>
        </section>

      </main>
    </>
  );
}

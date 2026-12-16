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
import RotatingWord from '@/components/RotatingWord';
import OctLogo from '@/components/OctLogo';
import DecisionGuide from '@/components/DecisionGuide';
import DownloadPicker from '@/components/DownloadPicker';

export const metadata: Metadata = {
  title: 'Octra Wallet — Download the Private Wallet for Octra (OCT)',
  description:
    'Download Octra Wallet free for Android, Windows, macOS and Linux. Hold OCT, encrypt a private balance and send stealth transfers with PVAC proofs made on your device.',
  keywords: [
    'Octra wallet', 'download Octra wallet', 'OCT wallet', 'private crypto wallet',
    'PVAC', 'stealth transfer', 'encrypted balance', 'Octra Circles',
  ],
  alternates: { canonical: 'https://octrawallet.com/' },
  openGraph: {
    title: 'Octra Wallet — Download the Private Wallet for Octra (OCT)',
    description:
      'Free, open-source Octra wallet for Android and desktop. Private balances, stealth transfers and Circles, with keys on your device.',
    url: 'https://octrawallet.com/',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Octra Wallet — Download the Private Wallet for Octra (OCT)',
    description:
      'Hold OCT, encrypt a private balance and send stealth transfers. Free for Android and desktop, keys on your device.',
  },
};

const APK_URL =
  'https://github.com/Xyntera/Octra-Wallet/releases/download/v1.4.1/Octra-Wallet-v1.4.1-android.apk';

const DESKTOP_DOWNLOADS = [
  { label: 'Windows', url: 'https://github.com/Xyntera/Octra-Wallet/releases/download/v1.4.1/Octra-Wallet-v1.4.1-windows-x64-Setup.exe' },
  { label: 'macOS', url: 'https://github.com/Xyntera/Octra-Wallet/releases/download/v1.4.1/Octra-Wallet-v1.4.1-macos-arm64.dmg' },
  { label: 'Linux', url: 'https://github.com/Xyntera/Octra-Wallet/releases/download/v1.4.1/Octra-Wallet-v1.4.1-linux-x64.deb' },
];

const BETA_TAG = 'v1.5.0-beta.6';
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
  { q: 'What is Octra Wallet?', a: 'Octra Wallet is a free, open-source wallet for the Octra (OCT) cryptocurrency network, on Android and desktop (Windows, macOS, Linux). The PVAC privacy library is built into the app, so privacy operations run on your device. There is no wallet server.' },
  { q: 'How do I install Octra Wallet on Android?', a: 'Download the APK from GitHub Releases. In Settings → Apps → Special app access → Install unknown apps, enable it for your browser or Files app. Open the APK and tap Install. Requires Android 6.0+.' },
  { q: 'What is PVAC and why does it matter?', a: "PVAC (Private Value and Computation) is Octra's on-chain privacy system. It lets you encrypt OCT into a private shielded balance and send stealth transfers that only the recipient can discover. Octra Wallet makes PVAC proofs on your phone. No cloud service sees them." },
  { q: 'What are privacy computations?', a: "Privacy computations are programs working on encrypted values instead of exposed ones. Octra is an HFHE network with public and encrypted state side by side, so a value does not have to be revealed to be used: balances can be checked, transfers validated, and Circles — Octra's HFHE programs — are built to run on private state. In the wallet, every PVAC proof behind those computations is generated on your device by the native library inside the app." },
  { q: 'Is Octra Wallet safe? Who holds my keys?', a: 'Yes, if you keep your seed phrase safe. Octra Wallet is non-custodial: keys and seed phrase stay in encrypted storage on your device. The source is on GitHub and every APK is built by public CI.' },
  { q: 'What are Circles?', a: 'Circles are Octra\'s private app spaces (oct:// resources). Since v1.4.0 the wallet has a mobile Circles viewer. Paste or scan a circle id to read its public identity and program info from the node. It is read-only.' },
  { q: 'Does Octra Wallet work on both mainnet and devnet?', a: 'Yes. Mainnet and devnet use different PVAC key formats, so the wallet carries both profiles and picks the right one for the network you select.' },
  { q: 'Does Octra Wallet support multiple wallets?', a: 'Yes. Create, import or add watch-only wallets. Each has its own name, colour and history, and switching takes one tap.' },
  { q: 'What is the Portfolio tab?', a: 'Added in v1.0.2. It shows your total OCT holdings in USD at the live CoinGecko price, an interactive 7-day OCT/USD chart, 24h change badge, and individual wallet USD breakdowns.' },
  { q: 'Which Android versions are supported?', a: 'Android 6.0 (API 23) or newer. The APK covers arm64-v8a and x86_64, so it runs on current Android phones and tablets.' },
  { q: 'How do I back up my wallet?', a: 'Tap the menu icon (top-right) on the Home tab → Export. Copy your private key or 12-word seed phrase and store it offline. There is no recovery option if you lose it.' },
  { q: 'Will Octra Wallet be on the Google Play Store?', a: 'Not yet. For now, install the signed APK from GitHub Releases. It is built by public CI.' },
];

const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': 'https://octrawallet.com/#website', url: 'https://octrawallet.com/', name: 'Octra Wallet', publisher: { '@id': 'https://octrawallet.com/#organization' } },
    { '@type': 'Organization', '@id': 'https://octrawallet.com/#organization', name: 'Octra Wallet', url: 'https://octrawallet.com/', sameAs: ['https://github.com/Xyntera/Octra-Wallet', 'https://x.com/octrawallet'] },
    { '@type': 'SoftwareApplication', name: 'Octra Wallet', operatingSystem: 'Android 6.0+, Windows 10+, macOS 11+, Linux', applicationCategory: 'FinanceApplication', softwareVersion: '1.4.1', downloadUrl: APK_URL, url: 'https://octrawallet.com/', isAccessibleForFree: true, license: 'https://www.gnu.org/licenses/gpl-2.0.html', featureList: ['Private PVAC balance', 'Stealth transfers', 'Privacy computations', 'Circles viewer', 'OCT to wOCT bridge', 'Multiple wallets'], offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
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
    desc: 'Public balance and PVAC-encrypted private balance on one screen. Send, receive, encrypt and decrypt are one tap away.',
    variant: 'cream',
    img: { src: '/assets/ss-home.jpg', alt: 'Octra Wallet Home screen: 1139 OCT public balance, 137 OCT private balance, Send Receive Encrypt Decrypt action buttons' },
  },
  {
    title: 'Your OCT, priced live.',
    desc: 'Live OCT/USD price from CoinGecko, a 7-day chart, 24h change, and the dollar value of each wallet.',
    variant: 'lav',
    motion: { file: '03-portfolio.svg', alt: 'Animated illustration of a live portfolio with price chart and wallet breakdown' },
  },
  {
    title: 'History you can actually read.',
    desc: 'History for the active wallet: transfers, stealth claims, encrypt and decrypt, each with a link to OctraScan.',
    variant: 'yellow',
    motion: { file: '11-history.svg', alt: 'Animated illustration of clear transaction history with public and private activity' },
  },
  {
    title: 'Every wallet, one tap away.',
    desc: 'HD wallets, derived accounts and watch-only addresses, with names and colours. History stays with the wallet you picked.',
    variant: 'pink',
    motion: { file: '04-wallets.svg', alt: 'Animated illustration of switching between wallets, including watch-only accounts' },
  },
  {
    title: 'Send without showing.',
    desc: 'Stealth transfers are built and proven on your phone. Only the recipient can find the payment.',
    variant: 'black',
    motion: { file: '02-stealth.svg', alt: 'Animated illustration of a stealth transfer from sender to recipient, sent privately' },
  },
];

const MOVE_SLIDES: Slide[] = [
  {
    title: 'Send to one, or five at once.',
    desc: 'Send OCT from the app, or pay up to 5 recipients in one batch. Nonces are handled for you.',
    variant: 'lav',
    motion: { file: '12-bulk.svg', alt: 'Animated illustration of batch sending to multiple recipients in one flow' },
  },
  {
    title: 'Swap without leaving.',
    desc: 'Swap OCT in the built-in DEX. You see the quote and price impact before you confirm.',
    variant: 'cream',
    motion: { file: '05-swap.svg', alt: 'Animated illustration of exchanging OCT in one swap flow with a quote' },
    badge: 'New in v1.3.0',
  },
  {
    title: 'Bridge to wOCT, and back.',
    desc: 'Bridge OCT to wrapped OCT (wOCT) on Ethereum, and bridge back to Octra when you want.',
    variant: 'yellow',
    motion: { file: '06-bridge.svg', alt: 'Animated illustration of bridging OCT to wrapped OCT and back' },
  },
  {
    title: 'Any token, by address.',
    desc: 'Add any Octra token by contract address, check its balance and send it. Swipe to remove tokens you are done with.',
    variant: 'pink',
    Icon: Coins,
  },
  {
    title: 'Fees checked before you send.',
    desc: 'The wallet fetches the recommended fee for each operation before you submit, so you do not guess.',
    variant: 'black',
    Icon: Zap,
  },
];

const SECURITY_SLIDES: Slide[] = [
  {
    title: 'Privacy operations, on-device.',
    desc: 'Register a PVAC key, encrypt OCT, decrypt it, send stealth transfers, scan and claim — all on your device, on mainnet and devnet.',
    variant: 'cream',
    motion: { file: '07-pvac.svg', alt: 'Animated illustration of the native PVAC core generating a proof on-device' },
  },
  {
    title: 'Locked to you alone.',
    desc: '4-digit PIN, fingerprint or face unlock if you want it, auto-lock timing, and lockout after repeated wrong PINs.',
    variant: 'pink',
    Icon: Fingerprint,
  },
  {
    title: 'Circles, on mobile first.',
    desc: 'Paste or scan a circle id or oct:// URI to read its public identity, program info and objects from the node.',
    variant: 'yellow',
    motion: { file: '09-circles.svg', alt: 'Animated illustration of exploring Circles private programs and their objects' },
    badge: 'New in v1.4.0',
  },
  {
    title: 'Only you hold the keys.',
    desc: 'Private keys and seed phrase stay in encrypted storage on your device. We never see them and cannot recover them.',
    variant: 'lav',
    motion: { file: '10-custody.svg', alt: 'Animated illustration of self-custody: only you hold the keys' },
  },
  {
    title: 'Read the source yourself.',
    desc: 'Flutter source, native C++ bridge and PVAC backend are on GitHub. Releases are built by public GitHub Actions.',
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
            <div className="insp-orbit" aria-hidden="true">
              <span className="insp-tile t1"><OctLogo size={30} /></span>
              <span className="insp-tile t2"><ShieldCheck /></span>
              <span className="insp-tile t3"><EyeOff /></span>
              <span className="insp-tile t4"><Coins /></span>
              <span className="insp-tile t5"><Cpu /></span>
              <span className="insp-tile t6"><Send /></span>
              <span className="insp-tile t7"><Hexagon /></span>
              <span className="insp-tile t8"><Fingerprint /></span>
              <span className="insp-tile t9"><LockKeyhole /></span>
              <span className="insp-tile t10"><Repeat /></span>
              {['e1','e2','e3','e4','e5','e6','e7','e8','e9','e10','e11','e12'].map((c) => (
                <span key={c} className={`insp-tile insp-tile--empty ${c}`} />
              ))}
            </div>
            <div className="ph-hero-copy">
              <a className="release-pill" href="https://github.com/Xyntera/Octra-Wallet/releases/tag/v1.4.1" target="_blank" rel="noreferrer noopener">v1.4.1 now available <span aria-hidden="true">→</span></a>
              <h1 id="hero-heading">
                <span className="h-line">Your home for private</span>
                <span className="h-line insp-blue"><RotatingWord /></span>
              </h1>
              <p className="insp-hero-sub">Private balances, stealth transfers and programs that compute on encrypted values — proofs made on your device, keys never leaving it.</p>
              <div className="ph-hero-actions">
                <a className="ph-cta" href={APK_URL} target="_blank" rel="noreferrer noopener"
                  aria-label="Download Octra Wallet v1.4.1 APK for Android">
                  <Smartphone aria-hidden="true" />
                  Download Octra Wallet
                </a>
                <DownloadPicker />
              </div>
              <p className="platform-row" aria-label="Available on Android, Windows, macOS and Linux">Android · Windows · macOS · Linux</p>
              <LivePrice />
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

        {/* ── Stats strip (inspicado library-stats pattern, true facts) ── */}
        <section className="insp-stats section-shell" aria-label="Octra Wallet at a glance">
          {[['v1.4.1','stable release'],['4','platforms'],['0','wallet servers'],['GPL-2.0','open source']].map(([n,l])=>(
            <div className="insp-stat" key={l}><strong>{n}</strong><span>{l}</span></div>
          ))}
        </section>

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
          heading="Hold, send and hide OCT."
          slides={WALLET_SLIDES}
        />

        {/* ── Carousel 2: move money ── */}
        <CarouselSection
          id="move-money"
          label="Move Money"
          heading="Send, swap and bridge OCT."
          slides={MOVE_SLIDES}
        />

        {/* ── Security: the deep-purple room, with Privacy Computations ── */}
        <section className="ph-room reveal" id="security" aria-labelledby="security-heading">
          <div className="section-shell">
            <span className="ph-label">Your security</span>
            <div className="ph-section-head">
              <h2 id="security-heading">Your keys. Your control.</h2>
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
                  PVAC means Private Value <em>and Computation</em>. A value can stay
                  encrypted while a program checks it, moves it or computes on it.
                  The program works on the ciphertext. It never sees the number.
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
                  { Icon: Cpu, tag: 'On-device', title: 'Proofs computed on your phone', desc: 'Proofs are made by the native library in the app, in about one to five seconds on a current phone. No server round-trip. No key leaves the device.' },
                  { Icon: LockKeyhole, tag: 'PVAC', title: 'Encrypted while in use', desc: 'Encrypt, decrypt, stealth send, scan and claim all work on ciphertext, so amounts are not sitting on-chain in plain text.' },
                  { Icon: Hexagon, tag: 'Circles · HFHE', title: 'Programs on private state', desc: 'Octra keeps public and encrypted state side by side. Circles are programs built for that encrypted state. View them in the wallet, build them in OctraStudio.' },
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
                A value does not have to be revealed to be used. The proof runs on
                your phone, not on a server you have to trust.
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
            <p>No app store needed. The APK installs on Android 6.0 and newer.</p>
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
            <h2 id="arch-heading">No wallet server. No custodian.</h2>
            <p>Flutter runs the interface. Native code runs the crypto. Long PVAC work runs in the background, so the app stays responsive.</p>
          </div>
          <div className="pipeline mg-stagger">
            <article className="pipeline-step reveal">
              <span className="step-num">01</span>
              <div className="feature-icon-wrap small" aria-hidden="true"><Smartphone /></div>
              <h3>Flutter UI</h3>
              <p>Screens, portfolio, history, QR codes and every confirmation you tap.</p>
            </article>
            <div className="pipeline-arrow" aria-hidden="true" />
            <article className="pipeline-step reveal" style={{ animationDelay: '.1s' }}>
              <span className="step-num">02</span>
              <div className="feature-icon-wrap small" aria-hidden="true"><Cable /></div>
              <h3>Dart FFI bridge</h3>
              <p>JSON commands between Dart and native C++, run one at a time in the background.</p>
            </article>
            <div className="pipeline-arrow" aria-hidden="true" />
            <article className="pipeline-step reveal" style={{ animationDelay: '.2s' }}>
              <span className="step-num">03</span>
              <div className="feature-icon-wrap small" aria-hidden="true"><Cpu /></div>
              <h3>Native PVAC</h3>
              <p>The C++ PVAC backend ships as <span className="mono">liboctra_core.so</span> and runs on the device.</p>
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

        {/* ── Decision + comparison guides (zip pack idea, native) ── */}
        <section className="section-shell reveal" id="choose" aria-labelledby="choose-heading">
          <span className="ph-label">Start here</span>
          <div className="ph-section-head"><h2 id="choose-heading">Wallet or Studio? Public or private?</h2></div>
          <DecisionGuide />
        </section>

        {/* ── FAQ ── */}
        <section className="section-shell faq-section reveal" id="faq" aria-labelledby="faq-heading">
          <div className="section-heading centered">
            <span className="eyebrow">FAQ</span>
            <h2 id="faq-heading">Octra Wallet questions, answered.</h2>
          </div>
          <FaqAccordion items={faqs} />
          <p style={{ textAlign: 'center', marginTop: '24px' }}>
            <Link href="/faq" className="ph-link" style={{ fontWeight: 700, fontSize: '0.9rem' }}>
              Read all Octra Wallet FAQs →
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
                <a href="https://github.com/Xyntera/Octra-Wallet/releases/latest" target="_blank" rel="noreferrer noopener">Octra Wallet release notes on GitHub</a>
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
                <strong>Octra Wallet v1.5.0-beta.6</strong> answers 61 Circle
                bridge methods — reads under per-circle consent, every signed
                write confirmed in a native dialog before it signs — and PVAC
                privacy setup now follows the connected node, so mainnet
                registration uses the current key_switch route.
                <strong>OctraStudio v1.1.0-beta.5</strong> ships in the same
                release with split editors, live compile diagnostics, a saved
                transaction queue, themes and an FHE playground.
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
                OctraStudio — the Octra IDE
              </Link>
              <p className="ph-beta-note">Beta builds are for testing — devnet recommended. The stable release above remains the official app.</p>
            </div>
          </div>
        </section>

      </main>
    </>
  );
}

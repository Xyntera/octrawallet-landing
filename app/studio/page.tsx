import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Hammer, Code, Layers, FolderOpen, Wrench, Globe, ShieldCheck,
  Download, Github, Lock, ArrowRight,
  Terminal, Boxes, KeyRound,
} from 'lucide-react';
import JsonLd from '@/components/JsonLd';
import FaqAccordion from '@/components/FaqAccordion';
import StudioVisual from '@/components/StudioVisual';
import SignatureMotion from '@/components/SignatureMotion';

export const metadata: Metadata = {
  title: { absolute: 'OctraStudio — Octra IDE for AML Programs & Circles' },
  description:
    'Download OctraStudio, the free desktop IDE for Octra developers. Write AML, compile on the node, deploy programs and publish Circles on Windows, macOS and Linux.',
  keywords: [
    'OctraStudio', 'Octra IDE', 'Octra developer tools', 'AML programming',
    'deploy Octra program', 'Octra Circles', 'Circle Studio', 'build on Octra',
  ],
  alternates: { canonical: 'https://octrawallet.com/studio' },
  openGraph: {
    title: 'OctraStudio — Octra IDE for AML Programs & Circles',
    description:
      'Write AML, compile on the node, deploy programs and publish Circles. Free, open-source desktop IDE for Windows, macOS and Linux.',
    url: 'https://octrawallet.com/studio',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OctraStudio — Octra IDE for AML Programs & Circles',
    description: 'AML editor, node compiler, Circle tools and dev tools in one desktop app. Free beta, open source.',
  },
};

const TAG = 'v1.5.0-beta.4';
const BASE = `https://github.com/Xyntera/Octra-Wallet/releases/download/${TAG}`;
const RELEASE_PAGE = `https://github.com/Xyntera/Octra-Wallet/releases/tag/${TAG}`;

const DOWNLOADS = [
  {
    platform: 'Windows',
    detail: 'Windows 10/11 · x64',
    primary: { label: 'Setup.exe', url: `${BASE}/OctraStudio-${TAG}-windows-x64-Setup.exe` },
    alt: { label: 'Portable .zip', url: `${BASE}/OctraStudio-${TAG}-windows-x64.zip` },
  },
  {
    platform: 'macOS',
    detail: 'macOS 11+ · Apple Silicon',
    primary: { label: '.dmg', url: `${BASE}/OctraStudio-${TAG}-macos-arm64.dmg` },
    alt: { label: 'Portable .zip', url: `${BASE}/OctraStudio-${TAG}-macos-arm64.zip` },
  },
  {
    platform: 'Linux',
    detail: 'Linux x64 · GTK3',
    primary: { label: '.deb', url: `${BASE}/OctraStudio-${TAG}-linux-x64.deb` },
    alt: { label: 'Portable .tar.gz', url: `${BASE}/OctraStudio-${TAG}-linux-x64.tar.gz` },
  },
];

const TEMPLATES = [
  { name: 'token', desc: 'OCS01 token with its interface — the full multi-file project' },
  { name: 'vault', desc: 'Custody vault program skeleton' },
  { name: 'escrow', desc: 'Two-party escrow flow' },
  { name: 'multisig', desc: 'Multi-signature approvals' },
  { name: 'amm', desc: 'Automated market maker starter' },
  { name: 'empty', desc: 'A blank program with an owner state — the hello-world' },
];

const FAQS = [
  {
    q: 'What is OctraStudio?',
    a: 'OctraStudio is a desktop IDE for building on the Octra Network. It has an AML editor, a compiler that runs on the node, tools to deploy programs and publish Circles, and a dev-tools suite: program console, transaction inspector, PVAC migration checker and node panel. It runs on Windows, macOS and Linux.',
  },
  {
    q: 'Do I need a separate wallet for OctraStudio?',
    a: 'No. OctraStudio uses the same vault as Octra Wallet on that computer: same wallets, same passcode, same networks. Your keys stay on your machine and sign locally.',
  },
  {
    q: 'How does compiling work without a local toolchain?',
    a: "The Octra node itself compiles AML. OctraStudio sends your source to the node's compiler (octra_compileAml / octra_compileAmlMulti — the same RPCs the official web client's IDE uses) and gets back bytecode, an ABI and a deploy payload. Deploying is one signed transaction with the standard program_deploy fee rule. There is nothing to install locally beyond the app.",
  },
  {
    q: 'What can I build with it?',
    a: 'Standalone Octra programs from multi-file AML projects (the six official templates are bundled), and circles — Octra\u2019s app spaces — including sealed circles whose files are encrypted on your device before publishing. Circle Manager lets you keep working on circles that already exist: inspect assets and replace them with an itemized fee dry-run before you sign.',
  },
  {
    q: 'Is OctraStudio free and open source?',
    a: 'Yes. OctraStudio is part of the Octra Wallet project on GitHub (GPL-2.0), built by the same public CI pipeline, with checksums published for every file. The current Studio beta is v1.1.0-beta.3, shipped inside the v1.5.0-beta.4 release — build on devnet first.',
  },
  {
    q: 'Can an AI assistant work inside OctraStudio?',
    a: 'Yes. Studio Bridge is a local API that lets an AI assistant read and write project files and run compiles on your machine. Deploying is never exposed through it — every deploy and publish still needs your signature in the app.',
  },
  {
    q: 'Which networks does it support?',
    a: 'Mainnet and devnet, with the same dual-profile PVAC core as the wallet. Dev work belongs on devnet: the studio shows the active network everywhere it matters, and every publish or deploy confirms the network before signing.',
  },
];

const appSchema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'OctraStudio',
  operatingSystem: 'Windows 10+, macOS 11+, Linux',
  applicationCategory: 'DeveloperApplication',
  softwareVersion: '1.1.0-beta.3',
  downloadUrl: RELEASE_PAGE,
  url: 'https://octrawallet.com/studio',
  isAccessibleForFree: true,
  license: 'https://www.gnu.org/licenses/gpl-2.0.html',
  featureList: [
    'AML editor for Octra programs',
    'Compile AML on the Octra node (octra_compileAml)',
    'Deploy standalone Octra programs',
    'Create, publish and manage Circles',
    'Program console and transaction inspector',
    'PVAC migration checker',
    'Studio Bridge local API for AI assistants',
  ],
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  publisher: { '@type': 'Organization', name: 'Octra Wallet', url: 'https://octrawallet.com/' },
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
};

export default function StudioPage() {
  return (
    <main>
      <JsonLd schema={appSchema} />
      <JsonLd schema={faqSchema} />

      {/* ── Hero ── */}
      <section className="studio-hero section-shell">
        <div className="studio-hero-copy reveal">
          <span className="eyebrow studio-eyebrow">
            <Hammer className="icon-sm" aria-hidden="true" /> OctraStudio · Desktop IDE · Beta
          </span>
          <h1 className="studio-title">
            Build on Octra.<br />
            <span className="studio-grad">Ship from your desktop.</span>
          </h1>
          <p className="studio-lede">
            The desktop IDE for Octra developers. Write AML in a VS Code-style
            workbench, compile it <strong>on the node</strong>, deploy programs and
            publish Circles — with the same vault as Octra Wallet. Your keys never
            leave your computer.
          </p>
          <div className="hero-actions">
            <a className="button button-primary button-xl" href={DOWNLOADS[0].primary.url} target="_blank" rel="noreferrer noopener">
              <Download aria-hidden="true" /> <span className="cta-label-desktop">Download for Windows</span><span className="cta-label-mobile">Download OctraStudio</span>
            </a>
            <a className="button button-ghost button-xl" href="#download">
              All platforms
            </a>
          </div>
          <p className="studio-fineprint">
            OctraStudio v1.1.0-beta.3 · in the v1.5.0-beta.4 release · Free &amp; open source
          </p>
        </div>

        {/* Animated code-built IDE — write → compile → deploy → live */}
        <StudioVisual />
      </section>

      {/* ── Metrics ── */}
      <section className="section-shell" style={{ paddingBottom: 72 }}>
        <div className="metrics reveal mg-stagger">
          <div className="metric-card">
            <Code className="metric-icon" aria-hidden="true" />
            <strong>Node-compiled AML</strong>
            <p>No local toolchain to install. The node compiles your AML.</p>
          </div>
          <div className="metric-card">
            <Boxes className="metric-icon" aria-hidden="true" />
            <strong>6 official templates</strong>
            <p>Token, vault, escrow, multisig, AMM and empty</p>
          </div>
          <div className="metric-card">
            <KeyRound className="metric-icon" aria-hidden="true" />
            <strong>One vault</strong>
            <p>Shares Octra Wallet&apos;s wallets, passcode and networks</p>
          </div>
          <div className="metric-card">
            <Terminal className="metric-icon" aria-hidden="true" />
            <strong>Dev tools included</strong>
            <p>Program console, tx inspector, migration checker, node panel</p>
          </div>
        </div>
      </section>

      {/* ── Features (bento) ── */}
      <section className="section-shell" style={{ paddingBottom: 72 }}>
        <div className="section-heading reveal">
          <span className="eyebrow">Octra developer tools</span>
          <h2>Write AML. Deploy programs. Publish Circles.</h2>
          <p>Editor, compiler, deploy flow, Circle tools and a wallet in one desktop app. Nothing to set up before your first compile.</p>
        </div>
        <div className="feature-grid reveal mg-stagger">
          <div className="feature-card">
            <div className="feature-icon-wrap blue"><Code aria-hidden="true" /></div>
            <h3>AML programs IDE</h3>
            <p>Multi-file AML projects with six official templates built in. Compile through the node&apos;s compiler, check the bytecode and ABI, then deploy. You see the program address and the fee before you sign.</p>
          </div>
          <div className="feature-card">
            <SignatureMotion file="09-circles.svg" className="studio-sig"
              alt="OctraStudio Circle Studio: creating and publishing a Circle program on the Octra Network" />
            <h3>Circle Studio</h3>
            <p>Create a public or sealed Circle and publish its files in one flow. Sealed files are encrypted on your device first. Every publish starts with a dry-run that lists sizes, chunks and fees.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon-wrap blue"><FolderOpen aria-hidden="true" /></div>
            <h3>Circle Manager</h3>
            <p>Open a Circle that already exists, preview its assets, and replace them from text or binary files. Fees are listed before you sign anything.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon-wrap blue"><Wrench aria-hidden="true" /></div>
            <h3>Developer tools</h3>
            <p>Call any Circle or standalone program from the console, inspect transactions, and check an account&apos;s PVAC migration route in plain language. Studio Bridge also lets an AI assistant edit and compile your project locally — deploys always need your signature.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon-wrap blue"><Globe aria-hidden="true" /></div>
            <h3>Node panel</h3>
            <p>Use a public gateway or your own Octra node. The panel shows health and latency per endpoint and switches in one tap. Errors come back in plain language, not raw node output.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon-wrap blue"><ShieldCheck aria-hidden="true" /></div>
            <h3>The wallet, built in</h3>
            <p>The full Octra Wallet is inside: balances, private transfers and the Circle browser. Test what you built in the same window, with the same vault.</p>
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="section-shell" style={{ paddingBottom: 72 }}>
        <div className="section-heading reveal">
          <span className="eyebrow">How it works</span>
          <h2>How OctraStudio works</h2>
        </div>
        <div className="feature-grid reveal mg-stagger">
          <div className="feature-card">
            <div className="step-num-big" aria-hidden="true">1</div>
            <h3>Start from a template</h3>
            <p>Start with token, vault, escrow, multisig, AMM or empty — or open a project from disk. Projects are plain JSON in <span className="mono">~/OctraStudioProjects</span>.</p>
          </div>
          <div className="feature-card">
            <div className="step-num-big" aria-hidden="true">2</div>
            <h3>Compile through the network</h3>
            <p>Your AML goes to the node&apos;s compiler (<span className="mono">octra_compileAml</span>), the same RPC the official web client uses. Bytecode, ABI and deploy payload come back. No SDK, no local build chain.</p>
          </div>
          <div className="feature-card">
            <div className="step-num-big" aria-hidden="true">3</div>
            <h3>Deploy and open it</h3>
            <p>One signed transaction deploys the program. Circles publish the same way and open straight away in the built-in Circle browser. Sealed Circles decrypt on your device.</p>
          </div>
        </div>
        <div className="studio-templates reveal mg-stagger">
          {TEMPLATES.map((t) => (
            <div key={t.name} className="template-chip">
              <span className="mono">{t.name}</span>
              <p>{t.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Download ── */}
      <section className="download-section section-shell reveal" id="download" aria-labelledby="studio-download-heading">
        <div className="download-inner">
          <div className="download-copy">
            <span className="eyebrow">Free download · Beta</span>
            <h2 id="studio-download-heading">Download OctraStudio</h2>
            <p>Free beta for Windows, macOS (Apple Silicon) and Linux. Built by public CI, checksums published for every file. It uses your existing Octra Wallet vault on the same machine.</p>
            <p style={{ marginTop: 12 }}>
              <a href={RELEASE_PAGE} target="_blank" rel="noreferrer noopener" style={{ color: 'var(--blue)', fontWeight: 700 }}>
                All beta downloads and SHA256SUMS on GitHub <ArrowRight className="icon-sm" aria-hidden="true" style={{ verticalAlign: '-3px' }} />
              </a>
            </p>
          </div>
          <div className="studio-dl-grid mg-stagger">
            {DOWNLOADS.map((d) => (
              <div key={d.platform} className="studio-dl-card">
                <strong>{d.platform}</strong>
                <span>{d.detail}</span>
                <a className="button button-primary" href={d.primary.url} target="_blank" rel="noreferrer noopener">
                  <Download aria-hidden="true" /> {d.primary.label}
                </a>
                <a className="studio-dl-alt" href={d.alt.url} target="_blank" rel="noreferrer noopener">{d.alt.label}</a>
              </div>
            ))}
          </div>
        </div>
        <p className="download-note" style={{ marginTop: 18 }}>
          Beta software — build on devnet first. New to Octra? Start with the{' '}
          <Link href="/" style={{ color: 'var(--blue)', fontWeight: 700 }}>Octra Wallet download</Link>,
          read the <Link href="/docs" style={{ color: 'var(--blue)', fontWeight: 700 }}>Octra documentation</Link>,
          or see what changed in the <Link href="/blog" style={{ color: 'var(--blue)', fontWeight: 700 }}>Octra Wallet blog</Link>.
        </p>
      </section>

      {/* ── FAQ ── */}
      <section className="section-shell" style={{ paddingBottom: 84 }}>
        <div className="section-heading reveal">
          <span className="eyebrow"><Lock className="icon-sm" aria-hidden="true" /> Questions</span>
          <h2>OctraStudio questions, answered</h2>
        </div>
        <div className="faq-page-list reveal">
          <FaqAccordion items={FAQS} />
        </div>
        <div style={{ marginTop: 28, display: 'flex', gap: 10, flexWrap: 'wrap' }} className="reveal">
          <a className="button button-ghost" href="https://github.com/Xyntera/Octra-Wallet" target="_blank" rel="noreferrer noopener">
            <Github aria-hidden="true" /> Source on GitHub
          </a>
          <Link className="button button-ghost" href="/changelog">
            OctraStudio changelog
          </Link>
          <Link className="button button-ghost" href="/docs">
            Read the docs
          </Link>
        </div>
      </section>
    </main>
  );
}

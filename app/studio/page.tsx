import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Hammer, Code, Layers, FolderOpen, Wrench, Globe, ShieldCheck,
  Download, Github, CheckCircle2, FileCode, Lock, ArrowRight,
  Terminal, Boxes, KeyRound,
} from 'lucide-react';
import JsonLd from '@/components/JsonLd';
import FaqAccordion from '@/components/FaqAccordion';

export const metadata: Metadata = {
  title: 'OctraStudio — Developer Studio for the Octra Network',
  description:
    'OctraStudio is the desktop developer studio for Octra: a programs IDE that compiles AML on the node itself, Circle Studio and Circle Manager for building circle apps, and dev tools — sharing one vault with Octra Wallet. Free beta for Windows, macOS and Linux.',
  alternates: { canonical: 'https://octrawallet.com/studio' },
  openGraph: {
    title: 'OctraStudio — Developer Studio for the Octra Network',
    description:
      'Write AML, compile it on the node, deploy programs and publish circles — the desktop studio for Octra builders. Free beta for Windows, macOS and Linux.',
    url: 'https://octrawallet.com/studio',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OctraStudio — Developer Studio for Octra',
    description: 'Programs IDE, Circle Studio and dev tools for the Octra Network. One vault with Octra Wallet.',
  },
};

const TAG = 'v1.5.0-beta.3';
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
    a: 'OctraStudio is the desktop developer studio for the Octra Network, released as its own app alongside Octra Wallet. It bundles a programs IDE, Circle Studio and Circle Manager, and a dev-tools suite (program console, transaction inspector, PVAC migration checker, node panel) into one native desktop application for Windows, macOS and Linux.',
  },
  {
    q: 'Do I need a separate wallet for OctraStudio?',
    a: 'No. OctraStudio shares the Octra Wallet vault on the same machine — same wallets, same passcode, same networks. If you already use Octra Wallet on that computer, OctraStudio unlocks the same vault and signs with the same keys, which never leave your device.',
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
    a: 'Yes. OctraStudio is part of the Octra Wallet project on GitHub (GPL-2.0), built by the same public CI pipeline, with checksums published for every file. The current release is a beta (v1.1.0-beta.2) — devnet is recommended while you build.',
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
  softwareVersion: '1.1.0-beta.2',
  downloadUrl: RELEASE_PAGE,
  url: 'https://octrawallet.com/studio',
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
            <Hammer className="icon-sm" aria-hidden="true" /> OctraStudio · Beta
          </span>
          <h1 className="studio-title">
            Build on Octra.<br />
            <span className="studio-grad">Ship from your desktop.</span>
          </h1>
          <p className="studio-lede">
            The developer studio for the Octra Network — a programs IDE that compiles
            AML <strong>on the node itself</strong>, Circle Studio and Circle Manager for
            building circle apps, and a full dev-tools suite. One vault with Octra Wallet,
            keys always on your machine.
          </p>
          <div className="hero-actions">
            <a className="button button-primary button-xl" href={DOWNLOADS[0].primary.url} target="_blank" rel="noreferrer noopener">
              <Download aria-hidden="true" /> Download for Windows
            </a>
            <a className="button button-ghost button-xl" href="#download">
              All platforms
            </a>
          </div>
          <p className="studio-fineprint">
            v1.1.0-beta.2 · Free &amp; open source · Windows, macOS, Linux · Devnet recommended
          </p>
        </div>

        {/* CSS IDE mock — the product, drawn in markup */}
        <div className="ide-mock reveal" aria-hidden="true">
          <div className="ide-titlebar">
            <span className="ide-dot" /><span className="ide-dot" /><span className="ide-dot" />
            <span className="ide-title">OctraStudio — token project</span>
            <span className="ide-net">devnet</span>
          </div>
          <div className="ide-body">
            <div className="ide-side">
              <div className="ide-file active"><FileCode className="icon-sm" /> main.aml</div>
              <div className="ide-file"><FileCode className="icon-sm" /> interfaces/IOCS01.aml</div>
              <div className="ide-side-label">Templates</div>
              <div className="ide-file dim">vault · escrow · multisig</div>
              <div className="ide-file dim">amm · empty</div>
            </div>
            <pre className="ide-code"><code>
              <span className="tok-kw">Program</span> <span className="tok-type">Token</span> {'{'}{'\n'}
              {'  '}<span className="tok-kw">state</span> {'{'} total_supply: <span className="tok-type">u64</span>,{'\n'}
              {'          '}balances: <span className="tok-type">map</span>&lt;<span className="tok-type">address</span>, <span className="tok-type">u64</span>&gt; {'}'}{'\n'}
              {'  '}<span className="tok-kw">constructor</span>(supply: <span className="tok-type">u64</span>) {'{'}{'\n'}
              {'    '}self.total_supply = supply{'\n'}
              {'    '}self.balances[caller] = supply{'\n'}
              {'  }'}{'\n'}
              {'  '}<span className="tok-kw">pub fn</span> <span className="tok-fn">transfer</span>(to: <span className="tok-type">address</span>, amt: <span className="tok-type">u64</span>) {'{'}{'\n'}
              {'    '}<span className="tok-cm">// balances move; nothing leaves the device unsigned</span>{'\n'}
              {'  }'}{'\n'}
              {'}'}
            </code></pre>
          </div>
          <div className="ide-status">
            <span className="ide-ok"><CheckCircle2 className="icon-sm" /> Compiled on node · 3,912 bytes · deploy payload ready</span>
            <span className="ide-deploy">Deploy — 0.204 OCT</span>
          </div>
        </div>
      </section>

      {/* ── Metrics ── */}
      <section className="section-shell" style={{ paddingBottom: 72 }}>
        <div className="metrics reveal">
          <div className="metric-card">
            <Code className="metric-icon" aria-hidden="true" />
            <strong>Node-compiled AML</strong>
            <p>No local toolchain — the network builds your program</p>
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
            <strong>Full dev tools</strong>
            <p>Console, tx inspector, migration checker, node panel</p>
          </div>
        </div>
      </section>

      {/* ── Features (bento) ── */}
      <section className="section-shell" style={{ paddingBottom: 72 }}>
        <div className="section-heading reveal">
          <span className="eyebrow">Everything a builder needs</span>
          <h2>One studio, the whole workflow.</h2>
          <p>From the first line of AML to a published circle — without leaving the app, and without your keys ever leaving the device.</p>
        </div>
        <div className="feature-grid reveal">
          <div className="feature-card">
            <div className="feature-icon-wrap blue"><Code aria-hidden="true" /></div>
            <h3>Programs IDE</h3>
            <p>Multi-file AML projects with the official template set built in. Compile through the node&apos;s own compiler, inspect bytecode, ABI and verification, then deploy with the standard fee rule — the contract address is computed before you sign.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon-wrap blue"><Layers aria-hidden="true" /></div>
            <h3>Circle Studio</h3>
            <p>Create a circle — public or sealed — and publish its files in one flow. Sealed files are encrypted on your device; every publish starts with an itemized dry-run of sizes, chunking and fees.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon-wrap blue"><FolderOpen aria-hidden="true" /></div>
            <h3>Circle Manager</h3>
            <p>Keep building after day one: open circles that already exist, fetch and preview their assets, and replace them from text or binary files — again with the fees itemized before anything is signed.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon-wrap blue"><Wrench aria-hidden="true" /></div>
            <h3>Dev Tools</h3>
            <p>A program console for view/call on any circle or standalone program, a transaction inspector, and a PVAC migration checker that explains any account&apos;s route in plain language.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon-wrap blue"><Globe aria-hidden="true" /></div>
            <h3>Node panel</h3>
            <p>Point the studio at any Octra node — a gateway or your own node address — with per-endpoint health checks and latency, and one-tap switching. Networks that heal themselves instead of showing raw node errors.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon-wrap blue"><ShieldCheck aria-hidden="true" /></div>
            <h3>The wallet, built in</h3>
            <p>OctraStudio carries the full Octra Wallet — balances, private transfers, the circle browser — so testing what you built happens in the same window, with the same vault.</p>
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="section-shell" style={{ paddingBottom: 72 }}>
        <div className="section-heading reveal">
          <span className="eyebrow">How it works</span>
          <h2>Write. Compile on the node. Deploy.</h2>
        </div>
        <div className="feature-grid reveal">
          <div className="feature-card">
            <div className="step-num-big" aria-hidden="true">1</div>
            <h3>Start from a template</h3>
            <p>Pick token, vault, escrow, multisig, AMM or empty — or open a project from disk. Projects save as plain JSON under <span className="mono">~/OctraStudioProjects</span>.</p>
          </div>
          <div className="feature-card">
            <div className="step-num-big" aria-hidden="true">2</div>
            <h3>Compile through the network</h3>
            <p>Your AML goes to the node&apos;s compiler — the same one the official client uses — and comes back as bytecode with an ABI and deploy payload. No SDK, no local build chain.</p>
          </div>
          <div className="feature-card">
            <div className="step-num-big" aria-hidden="true">3</div>
            <h3>Deploy and open it</h3>
            <p>One signed transaction deploys the program. Circles publish the same way — and open immediately in the built-in circle browser, sealed ones decrypted locally.</p>
          </div>
        </div>
        <div className="studio-templates reveal">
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
            <h2 id="studio-download-heading">Get OctraStudio.</h2>
            <p>Desktop only — Windows, macOS (Apple Silicon) and Linux. Built by public CI with checksums for every file. It shares the Octra Wallet vault on the same machine.</p>
            <p style={{ marginTop: 12 }}>
              <a href={RELEASE_PAGE} target="_blank" rel="noreferrer noopener" style={{ color: 'var(--blue)', fontWeight: 700 }}>
                Beta release page — all files + SHA256SUMS <ArrowRight className="icon-sm" aria-hidden="true" style={{ verticalAlign: '-3px' }} />
              </a>
            </p>
          </div>
          <div className="studio-dl-grid">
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
          Beta software — build on devnet first. The stable wallet lives on the{' '}
          <Link href="/" style={{ color: 'var(--blue)', fontWeight: 700 }}>Octra Wallet homepage</Link>.
        </p>
      </section>

      {/* ── FAQ ── */}
      <section className="section-shell" style={{ paddingBottom: 84 }}>
        <div className="section-heading reveal">
          <span className="eyebrow"><Lock className="icon-sm" aria-hidden="true" /> Questions</span>
          <h2>OctraStudio FAQ</h2>
        </div>
        <div className="faq-page-list reveal">
          <FaqAccordion items={FAQS} />
        </div>
        <div style={{ marginTop: 28, display: 'flex', gap: 10, flexWrap: 'wrap' }} className="reveal">
          <a className="button button-ghost" href="https://github.com/Xyntera/Octra-Wallet" target="_blank" rel="noreferrer noopener">
            <Github aria-hidden="true" /> Source on GitHub
          </a>
          <Link className="button button-ghost" href="/changelog">
            Changelog
          </Link>
        </div>
      </section>
    </main>
  );
}

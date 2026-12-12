import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowLeftRight, Flame, Eye, Lock, ArrowRight, Download, ShieldCheck, Coins,
} from 'lucide-react';
import JsonLd from '@/components/JsonLd';
import FaqAccordion from '@/components/FaqAccordion';
import ClaimChecker from './ClaimChecker';
import BridgeBack from './BridgeBack';
import ClaimOnEthereum from './ClaimOnEthereum';
import { EthWalletProvider } from './EthWallet';

export const metadata: Metadata = {
  title: { absolute: 'OCT Bridge — Bridge OCT to wOCT and Back | Octra Wallet' },
  description:
    'Bridge OCT to wOCT on Ethereum and bridge back to Octra. Burning wOCT unlocks OCT automatically; locking OCT ends with a claim on Ethereum. Track every transfer here.',
  alternates: { canonical: 'https://octrawallet.com/bridge' },
  keywords: ['OCT bridge', 'bridge OCT to wOCT', 'wOCT', 'Octra Ethereum bridge', 'claim wOCT'],
  openGraph: {
    title: 'OCT Bridge — Bridge OCT to wOCT and Back | Octra Wallet',
    description:
      'Burn wOCT and the OCT unlocks on Octra automatically. Locked OCT the other way? Claim the wOCT on Ethereum here. Track every transfer by its burn hash.',
    url: 'https://octrawallet.com/bridge',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OCT Bridge — Bridge OCT to wOCT and Back',
    description: 'Burn wOCT and OCT unlocks on Octra. Lock OCT and claim wOCT on Ethereum. Track each transfer by hash.',
  },
};

const FAQS = [
  {
    q: 'I burned wOCT on Ethereum. Where is my OCT?',
    a: 'On its way to the Octra address that was encoded in the burn itself. Bridging back has no claim step: the bridge unlocks the OCT automatically, usually within about two minutes of the burn confirming on Ethereum. Paste the burn tx hash into Transfer status below and it will show "unlocked" once the recipient\u2019s balance shows the OCT has landed.',
  },
  {
    q: 'I locked OCT in the wallet app. Why is there no wOCT in my Ethereum wallet yet?',
    a: 'Because this direction has a second step. Locking OCT does not mint wOCT by itself — once the lock\u2019s epoch has a signed bridge header (usually a few minutes), the wOCT is minted by a claim transaction on Ethereum. Use the Claim on Ethereum panel on this page: connect the wallet that was named as the lock\u2019s recipient, and it finds the lock, assembles the claim, and submits it. You sign in your wallet and pay the Ethereum gas.',
  },
  {
    q: 'What does the claim on Ethereum actually need?',
    a: 'Three things, all assembled by this page: the epoch your lock landed in (read from the lock transaction), the signed bridge header the relayer publishes for that epoch, and the claim calldata for your lock\u2019s leaf in that header. The page verifies the calldata word-by-word against the epoch, recipient and amount, and simulates the claim before submitting it — a claim that already went through is detected and marked claimed instead of being sent twice.',
  },
  {
    q: 'I locked OCT long ago and never claimed it. Is it lost?',
    a: 'No. Unclaimed locks are listed in the relayer\u2019s public recovery feed, keyed by recipient address. Connect the recipient wallet in the Claim on Ethereum panel and scan — locks made in any app or browser are imported and can be claimed from there. You can also add a lock by hand with its Octra transaction hash and amount.',
  },
  {
    q: 'Do I need to connect a wallet or sign anything on this page?',
    a: 'For tracking a transfer, no — Transfer status reads public chain data only. For the two actions, yes: bridging back (the burn) and claiming wOCT are transactions you sign in your own Ethereum wallet. This page never sees a private key or seed phrase — if any page ever asks for those for a bridge, close it.',
  },
  {
    q: 'Why does my transfer sit at "burned — unlock pending"?',
    a: 'That means the burn is confirmed on Ethereum and the page is waiting for the recipient\u2019s Octra balance to rise by the burned amount. The unlock normally lands in about two minutes, but the public Octra gateway rate-limits balance reads, so a check can occasionally take longer. Keep the page open — it re-checks automatically — or come back later; entries are saved in your browser.',
  },
  {
    q: 'Can I track a transfer that went to someone else\u2019s Octra address?',
    a: 'Yes. The recipient and amount are decoded from the burn calldata itself — the chain is the source of truth — and Octra balances are public, so the unlock watch works for any recipient. One honesty note: for a burn added after the fact, the unlock baseline is inferred from the recipient\u2019s current balance and the burn\u2019s age, so "unlocked" means the balance is consistent with the unlock having landed.',
  },
  {
    q: 'The tracker rejected my transaction hash. Why?',
    a: 'The transaction has to be a wOCT burn sent to the Octra bridge contract on Ethereum mainnet (0xE7eD69b852fd2a1406080B26A37e8E04e7dA4caE) with burn calldata. Approvals, transfers, claims and transactions to any other contract are rejected, as are recipient or amount fields that do not match what the burn itself says.',
  },
];

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
};

export default function BridgePage() {
  return (
    <main>
      <JsonLd schema={faqSchema} />

      {/* ── Hero ── */}
      <section className="section-shell bridge-hero">
        <div className="reveal">
          <span className="eyebrow">
            <ArrowLeftRight className="icon-sm" aria-hidden="true" /> Octra Bridge · Ethereum ↔ Octra
          </span>
          <h1 className="bridge-title">
            Bridge between Ethereum and Octra.<br />
            <span className="studio-grad">Both directions, one page.</span>
          </h1>
          <p className="bridge-lede">
            Coming back — wOCT to OCT — the unlock is <strong>automatic</strong>: burn
            below and the OCT lands on its own. Going out — OCT to wOCT — the lock
            happens in the wallet, and the wOCT is <strong>claimed on Ethereum</strong>,
            right here. Every burn can be tracked to its unlock in Transfer status.
          </p>
        </div>
      </section>

      <EthWalletProvider>
        {/* ── Bridge back (the send panel is the hero action) ── */}
        <section className="section-shell" style={{ paddingBottom: 72 }}>
          <div className="section-heading reveal">
            <span className="eyebrow">Ethereum → Octra</span>
            <h2>Bridge wOCT back to Octra</h2>
            <p>
              Burn wOCT on Ethereum and name the Octra recipient. The burn is the
              whole trip — the bridge unlocks the OCT automatically, usually within
              about two minutes. Nothing to claim, nothing further to sign.
            </p>
          </div>
          <BridgeBack />
        </section>

        {/* ── Bridge to Ethereum: lock in the app, claim here ── */}
        <section className="section-shell" style={{ paddingBottom: 72 }}>
          <div className="section-heading reveal">
            <span className="eyebrow">Octra → Ethereum</span>
            <h2>Bridge OCT to Ethereum</h2>
            <p>
              Locking OCT happens in the Octra Wallet app, where the lock is signed
              with your Octra wallet. The wOCT does not arrive by itself — once the
              lock&rsquo;s bridge header lands, claim it on Ethereum below.
            </p>
          </div>
          <div className="bridge-send reveal" style={{ marginBottom: 20 }}>
            <div>
              <h3 style={{ marginBottom: 8 }}>Step 1 — lock OCT in the wallet app</h3>
              <p>
                Open the Bridge tab in Octra Wallet, choose the Ethereum recipient,
                and lock. Keep the lock transaction hash — the claim below resolves
                everything else from it and from the relayer&rsquo;s recovery feed.
              </p>
            </div>
            <div className="bridge-send-actions">
              <Link className="button button-primary" href="/">
                <Download aria-hidden="true" /> Download Octra Wallet
              </Link>
              <a
                className="button button-ghost"
                href="https://github.com/Xyntera/Octra-Wallet"
                target="_blank"
                rel="noreferrer noopener"
              >
                Octra Wallet source on GitHub <ArrowRight className="icon-sm" aria-hidden="true" />
              </a>
            </div>
          </div>
          <ClaimOnEthereum />
        </section>

        {/* ── Transfer status ── */}
        <section className="section-shell" style={{ paddingBottom: 72 }}>
          <div className="section-heading reveal">
            <span className="eyebrow">Transfer status</span>
            <h2>Track a bridge transfer</h2>
            <p>
              Bridging back is automatic — the OCT arrives on its own, and there is
              nothing to claim and no action needed. This tracker only shows where
              a transfer stands: paste a burn&rsquo;s Ethereum transaction hash and
              watch it go from confirming to burned to unlocked.
            </p>
          </div>
          <ClaimChecker />
        </section>
      </EthWalletProvider>

      {/* ── How it works ── */}
      <section className="section-shell" style={{ paddingBottom: 72 }}>
        <div className="section-heading reveal">
          <span className="eyebrow">How it works</span>
          <h2>How the OCT bridge works</h2>
          <p>The two directions are not symmetric — the return trip is automatic, the way out ends with a claim.</p>
        </div>
        <div className="direction-grid reveal">
          <div className="feature-card direction-card">
            <h3><Flame className="icon-sm" aria-hidden="true" /> Ethereum → Octra (automatic)</h3>
            <ol className="direction-steps">
              <li><strong>Burn wOCT</strong> through the bridge contract, naming the Octra recipient — in the panel above.</li>
              <li><strong>Wait ~2 minutes.</strong> The bridge verifies the burn and unlocks the OCT by itself.</li>
              <li><strong>Watch it land</strong> in Transfer status — the entry flips to unlocked when the recipient&rsquo;s balance shows it.</li>
            </ol>
          </div>
          <div className="feature-card direction-card">
            <h3><Coins className="icon-sm" aria-hidden="true" /> Octra → Ethereum (lock, then claim)</h3>
            <ol className="direction-steps">
              <li><strong>Lock OCT</strong> in the Octra Wallet app, naming the Ethereum recipient.</li>
              <li><strong>The header lands.</strong> The relayer publishes a signed bridge header for the lock&rsquo;s epoch.</li>
              <li><strong>Claim the wOCT</strong> in the Claim on Ethereum panel — one Ethereum transaction, signed by you, mints it.</li>
            </ol>
          </div>
        </div>
      </section>

      {/* ── Safety note ── */}
      <section className="section-shell" style={{ paddingBottom: 72 }}>
        <div className="feature-card reveal" style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
          <div className="feature-icon-wrap blue" style={{ marginBottom: 0 }}>
            <ShieldCheck aria-hidden="true" />
          </div>
          <div>
            <h3 style={{ marginBottom: 6 }}>Bridging never asks for your keys</h3>
            <p style={{ marginBottom: 0 }}>
              The only signatures in either direction are ordinary transactions
              inside your own wallet — a burn or a claim on Ethereum, a lock in the
              Octra Wallet app. There is no approval, fee or seed phrase that
              &ldquo;releases&rdquo; bridged funds, on any site, ever. Any page that
              asks for one is a scam. Transfer status only reads public chain data,
              and your tracked transfers never leave your browser.
            </p>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="section-shell" style={{ paddingBottom: 84 }}>
        <div className="section-heading reveal">
          <span className="eyebrow"><Lock className="icon-sm" aria-hidden="true" /> Questions</span>
          <h2>OCT bridge questions</h2>
        </div>
        <div className="faq-page-list reveal">
          <FaqAccordion items={FAQS} />
        </div>
      </section>
    </main>
  );
}

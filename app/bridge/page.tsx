import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowLeftRight, Flame, Eye, Lock, ArrowRight, Download, ShieldCheck,
} from 'lucide-react';
import JsonLd from '@/components/JsonLd';
import FaqAccordion from '@/components/FaqAccordion';
import ClaimChecker from './ClaimChecker';

export const metadata: Metadata = {
  title: 'Bridge — Claim OCT from Ethereum',
  description:
    'Burned wOCT on Ethereum? Track the automatic OCT unlock on Octra: paste the burn transaction hash and watch it go from confirming to burned to unlocked. Read-only, no wallet connection, nothing to sign.',
  alternates: { canonical: 'https://octrawallet.com/bridge' },
  openGraph: {
    title: 'Bridge — Claim OCT from Ethereum | Octra Wallet',
    description:
      'Track a wOCT burn and its automatic OCT unlock on Octra. Paste the burn tx hash — the checker verifies the receipt on Ethereum and watches the recipient\u2019s Octra balance until the OCT lands.',
    url: 'https://octrawallet.com/bridge',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Bridge — Claim OCT from Ethereum',
    description: 'Paste a burn tx hash, watch the OCT unlock land. Read-only tracking — no wallet, no signing.',
  },
};

const FAQS = [
  {
    q: 'I burned wOCT on Ethereum. Where is my OCT?',
    a: 'On its way to the Octra address that was encoded in the burn itself. The bridge unlocks OCT automatically, usually within about two minutes of the burn confirming on Ethereum. There is no claim step and no second transaction — paste the burn tx hash into the checker above and it will show "unlocked" once the recipient\u2019s balance shows the OCT has landed.',
  },
  {
    q: 'Do I need to connect a wallet or sign anything here?',
    a: 'No. This page is read-only tracking. It reads the burn transaction and its receipt from the public Ethereum RPC and the recipient\u2019s public balance from the Octra node. It never asks for a wallet connection, a signature, or a private key — if any page ever does that for a bridge "claim", close it.',
  },
  {
    q: 'Why does my entry sit at "burned — unlock pending"?',
    a: 'That means the burn is confirmed on Ethereum and the page is waiting for the recipient\u2019s Octra balance to rise by the burned amount. The unlock normally lands in about two minutes, but the public Octra gateway rate-limits balance reads, so a check can occasionally take longer. Keep the page open — it re-checks automatically — or come back later; entries are saved in your browser.',
  },
  {
    q: 'Can I track a burn that went to someone else\u2019s Octra address?',
    a: 'Yes. The recipient and amount are decoded from the burn calldata itself — the chain is the source of truth — and Octra balances are public, so the unlock watch works for any recipient. One honesty note: for a burn added after the fact, the unlock baseline is inferred from the recipient\u2019s current balance and the burn\u2019s age, so "unlocked" means the balance is consistent with the unlock having landed.',
  },
  {
    q: 'The checker rejected my transaction hash. Why?',
    a: 'The transaction has to be a wOCT burn sent to the Octra bridge contract on Ethereum mainnet (0xE7eD69b852fd2a1406080B26A37e8E04e7dA4caE) with burn calldata. Approvals, transfers, claims and transactions to any other contract are rejected, as are recipient or amount fields that do not match what the burn itself says.',
  },
  {
    q: 'How do I bridge OCT to Ethereum (the other direction)?',
    a: 'Locking OCT to mint wOCT happens in the Octra Wallet app (Bridge tab) or the Octra web wallet, where the lock transaction is signed with your wallet. This page covers only the return trip — tracking wOCT burns and their OCT unlocks — because that direction needs no signature at all.',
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
            <ArrowLeftRight className="icon-sm" aria-hidden="true" /> Octra Bridge · Ethereum → Octra
          </span>
          <h1 className="bridge-title">
            Claim OCT from Ethereum.<br />
            <span className="studio-grad">It lands on its own — watch it arrive.</span>
          </h1>
          <p className="bridge-lede">
            When wOCT is burned on Ethereum, the bridge unlocks the OCT automatically —
            no claim transaction exists. If you burned outside the wallet, or closed the
            tab mid-flow, paste the burn hash below: this checker verifies the burn on
            Ethereum and watches the recipient&rsquo;s Octra balance until the unlock lands.
          </p>
        </div>
      </section>

      {/* ── Claim checker ── */}
      <section className="section-shell" style={{ paddingBottom: 72 }}>
        <ClaimChecker />
      </section>

      {/* ── How it works ── */}
      <section className="section-shell" style={{ paddingBottom: 72 }}>
        <div className="section-heading reveal">
          <span className="eyebrow">How it works</span>
          <h2>Burn. Wait ~2 minutes. Unlocked.</h2>
          <p>The return trip over the bridge is a one-transaction flow — the burn is the whole of it.</p>
        </div>
        <div className="feature-grid reveal">
          <div className="feature-card">
            <div className="step-num-big" aria-hidden="true">1</div>
            <h3><Flame className="icon-sm" aria-hidden="true" /> Burn wOCT on Ethereum</h3>
            <p>In the Octra Wallet app or the web wallet, burn wOCT through the bridge contract. The burn calldata carries the Octra recipient address and the amount — nothing else is needed.</p>
          </div>
          <div className="feature-card">
            <div className="step-num-big" aria-hidden="true">2</div>
            <h3><Eye className="icon-sm" aria-hidden="true" /> Track it here</h3>
            <p>Paste the burn tx hash into the checker. It confirms the transaction really is a burn to the bridge contract, decodes the recipient and amount from the chain itself, and starts watching.</p>
          </div>
          <div className="feature-card">
            <div className="step-num-big" aria-hidden="true">3</div>
            <h3><Lock className="icon-sm" aria-hidden="true" /> OCT unlocks automatically</h3>
            <p>The bridge releases the OCT to the recipient, usually within about two minutes. The entry flips to <strong>unlocked</strong> when the recipient&rsquo;s balance shows it — no signature, no claim, no fee.</p>
          </div>
        </div>
      </section>

      {/* ── The other direction ── */}
      <section className="section-shell" style={{ paddingBottom: 72 }}>
        <div className="bridge-send reveal">
          <div>
            <span className="eyebrow">The other direction</span>
            <h2>Going out: OCT → wOCT</h2>
            <p>
              Sending OCT to Ethereum means locking it in the bridge vault and minting
              wOCT — a transaction your wallet has to sign, so it lives in the Octra
              Wallet app (Bridge tab) and the Octra web wallet, not on this page.
              Coming back is the burn you track above.
            </p>
          </div>
          <div className="bridge-send-actions">
            <Link className="button button-primary" href="/">
              <Download aria-hidden="true" /> Get Octra Wallet
            </Link>
            <a
              className="button button-ghost"
              href="https://github.com/Xyntera/Octra-Wallet"
              target="_blank"
              rel="noreferrer noopener"
            >
              Source on GitHub <ArrowRight className="icon-sm" aria-hidden="true" />
            </a>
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
            <h3 style={{ marginBottom: 6 }}>A real claim never asks for your keys</h3>
            <p style={{ marginBottom: 0 }}>
              The OCT unlock is automatic — there is no claim transaction, no approval
              and no fee to &ldquo;release&rdquo; your OCT. Any site that asks you to
              connect a wallet, sign a message or enter a seed phrase to claim bridged
              OCT is a scam. This page only reads public chain data, and your tracked
              burns never leave your browser.
            </p>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="section-shell" style={{ paddingBottom: 84 }}>
        <div className="section-heading reveal">
          <span className="eyebrow"><Lock className="icon-sm" aria-hidden="true" /> Questions</span>
          <h2>Bridge claim FAQ</h2>
        </div>
        <div className="faq-page-list reveal">
          <FaqAccordion items={FAQS} />
        </div>
      </section>
    </main>
  );
}

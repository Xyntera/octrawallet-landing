'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Check, Smartphone, Monitor, ArrowRight } from 'lucide-react';

/* Decision + comparison guides — idea from the supplied landing pack,
   rebuilt as a native component in our UI/UX. */
const TABS = [
  {
    id: 'wallet',
    label: 'I want to hold & send OCT',
    title: 'Octra Wallet',
    body: 'Android and desktop. Public and private balances, stealth transfers, bridge to wOCT, Circles viewer. Keys stay on your device.',
    points: ['Private PVAC balance', 'Stealth transfers', 'Android, Windows, macOS, Linux'],
    href: '#download',
    cta: 'Download the wallet',
    Icon: Smartphone,
  },
  {
    id: 'studio',
    label: 'I want to build programs',
    title: 'OctraStudio',
    body: 'Desktop IDE for Octra developers. Write AML, compile on the node, deploy programs and publish Circles — same vault as the wallet.',
    points: ['AML editor, VS Code-style', 'Compile on the node', 'Deploy Circles, sign locally'],
    href: '/studio',
    cta: 'Explore OctraStudio',
    Icon: Monitor,
  },
] as const;

const ROWS: [string, string, string][] = [
  ['Balance visible on-chain', 'Yes', 'No — encrypted'],
  ['Amount visible', 'Yes', 'No'],
  ['Who can find a payment', 'Anyone', 'Recipient only'],
  ['Proof made where', '—', 'On your device'],
  ['Best for', 'Everyday transfers', 'Money you keep private'],
];

export default function DecisionGuide() {
  const [active, setActive] = useState<(typeof TABS)[number]['id']>('wallet');
  const tab = TABS.find((t) => t.id === active)!;
  return (
    <div className="dg">
      <div className="dg-tabs" role="tablist" aria-label="Choose your path">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={active === t.id}
            className={active === t.id ? 'dg-tab is-active' : 'dg-tab'}
            onClick={() => setActive(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="dg-panel" role="tabpanel">
        <div className="dg-panel-copy">
          <h3>{tab.title}</h3>
          <p>{tab.body}</p>
          <ul>
            {tab.points.map((p) => (
              <li key={p}><Check aria-hidden="true" /> {p}</li>
            ))}
          </ul>
          <Link className="dg-cta" href={tab.href}>
            {tab.cta} <ArrowRight aria-hidden="true" />
          </Link>
        </div>
        <div className="dg-panel-art" aria-hidden="true">
          <span className="dg-art-tile"><tab.Icon /></span>
          <span className="dg-art-lines"><i /><i /><i /></span>
          <span className="dg-art-chip">{tab.id === 'wallet' ? 'Private balance · encrypted' : 'AML · compile · deploy'}</span>
        </div>
      </div>

      <div className="dg-compare">
        <h3>Public balance vs private balance</h3>
        <div className="dg-table-wrap">
          <table className="dg-table">
            <thead>
              <tr><th scope="col"><span className="sr-only">Feature</span></th><th scope="col">Public</th><th scope="col">Private (PVAC)</th></tr>
            </thead>
            <tbody>
              {ROWS.map(([k, a, b]) => (
                <tr key={k}><th scope="row">{k}</th><td>{a}</td><td>{b}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

import Link from 'next/link';
import Image from 'next/image';
import { Github } from 'lucide-react';

/* Footer — MetaMask-exact white footer on every page: brand + short line,
   social icon buttons (X + GitHub, the two real accounts),
   organised link columns across the full container, and the credit
   line. Every link is its own row with a 44px+ tap height. */

const COLUMNS: {
  title: string;
  links: { label: string; href: string; external?: boolean }[];
}[] = [
  {
    title: 'Product',
    links: [
      { label: 'OctraStudio IDE', href: '/studio' },
      { label: 'OCT Bridge', href: '/bridge' },
      { label: 'Wallet changelog', href: '/changelog' },
      {
        label: 'GitHub releases',
        href: 'https://github.com/Xyntera/Octra-Wallet/releases',
        external: true,
      },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Documentation', href: '/docs' },
      { label: 'Blog', href: '/blog' },
      { label: 'Wallet FAQ', href: '/faq' },
      { label: 'Privacy policy', href: '/privacy' },
    ],
  },
  {
    title: 'Community',
    links: [
      { label: 'X (Twitter)', href: 'https://x.com/octrawallet', external: true },
      {
        label: 'GitHub',
        href: 'https://github.com/Xyntera/Octra-Wallet',
        external: true,
      },
      { label: 'OctraScan', href: 'https://octrascan.io', external: true },
    ],
  },
];

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="footer" role="contentinfo">
      <div className="footer-hairline" aria-hidden="true" />
      <div className="footer-inner">
        <div className="footer-top">
          <div className="footer-brand-block">
            <div className="footer-brand-row">
              <Image
                src="/assets/owl-logo.png"
                alt="Octra Wallet"
                className="footer-owl"
                width={46}
                height={46}
                loading="lazy"
              />
              <strong>Octra Wallet</strong>
            </div>
            <p className="footer-tagline">
              Free, open-source wallet for Octra (OCT) on Android and desktop.
              Private balances and stealth transfers, keys on your device.
            </p>
            <div className="footer-socials">
              <a
                className="footer-social"
                href="https://x.com/octrawallet"
                target="_blank"
                rel="noreferrer noopener"
                aria-label="Octra Wallet on X"
              >
                <XIcon />
              </a>
              <a
                className="footer-social"
                href="https://github.com/Xyntera/Octra-Wallet"
                target="_blank"
                rel="noreferrer noopener"
                aria-label="Octra Wallet on GitHub"
              >
                <Github aria-hidden="true" />
              </a>
            </div>
          </div>

          <nav className="footer-cols" aria-label="Footer navigation">
            {COLUMNS.map((col) => (
              <div className="footer-col" key={col.title}>
                <h4>{col.title}</h4>
                <ul>
                  {col.links.map((l) => (
                    <li key={l.label}>
                      {l.external ? (
                        <a href={l.href} target="_blank" rel="noreferrer noopener">
                          {l.label}
                        </a>
                      ) : (
                        <Link href={l.href}>{l.label}</Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="footer-col footer-meta">
              <h4>Version</h4>
              <p className="footer-meta-version">v1.4.1</p>
              <p className="footer-meta-line">Android &amp; Desktop</p>
            </div>
          </nav>
        </div>

        <div className="footer-giant" aria-hidden="true">Octra Wallet</div>
        <div className="footer-bottom">
          <span>© 2026 Octra Wallet · Glaqz</span>
          <span className="footer-version">v1.4.1 · Android &amp; Desktop · octrawallet.com</span>
        </div>
      </div>
    </footer>
  );
}

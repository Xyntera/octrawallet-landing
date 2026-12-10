import Link from 'next/link';
import Image from 'next/image';

/* Footer — rebuilt on the immersive system: a textured deep-blue
   band with grain, grouped link columns (the site's existing links,
   regrouped only), a giant soft wordmark, and the existing brand
   line in the bottom row. */

const COLUMNS: {
  title: string;
  links: { label: string; href: string; external?: boolean }[];
}[] = [
  {
    title: 'Product',
    links: [
      { label: 'OctraStudio', href: '/studio' },
      { label: 'Bridge Claim', href: '/bridge' },
      { label: 'Changelog', href: '/changelog' },
      {
        label: 'Releases',
        href: 'https://github.com/Xyntera/Octra-Wallet/releases',
        external: true,
      },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Docs', href: '/docs' },
      { label: 'Blog', href: '/blog' },
      { label: 'FAQ', href: '/faq' },
      { label: 'Privacy', href: '/privacy' },
    ],
  },
  {
    title: 'Ecosystem',
    links: [
      {
        label: 'GitHub',
        href: 'https://github.com/Xyntera/Octra-Wallet',
        external: true,
      },
      { label: 'OctraScan', href: 'https://octrascan.io', external: true },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="footer" role="contentinfo">
      <div className="footer-hairline" aria-hidden="true" />
      <div className="footer-inner">
        <div className="footer-top">
          <div className="footer-brand-block">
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

          <nav className="footer-cols" aria-label="Footer navigation">
            {COLUMNS.map((col) => (
              <div className="footer-col" key={col.title}>
                <h4>{col.title}</h4>
                {col.links.map((l) =>
                  l.external ? (
                    <a
                      key={l.label}
                      href={l.href}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      {l.label}
                    </a>
                  ) : (
                    <Link key={l.label} href={l.href}>
                      {l.label}
                    </Link>
                  ),
                )}
              </div>
            ))}
          </nav>
        </div>

        <div className="footer-wordmark" aria-hidden="true">
          Octra Wallet
        </div>

        <div className="footer-bottom">
          <span>octrawallet.com · By Glaqz</span>
        </div>
      </div>
    </footer>
  );
}

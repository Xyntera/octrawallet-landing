'use client';

import { useEffect, useRef, useState } from 'react';
import { KeyRound, Lock, ShieldCheck, TrendingUp } from 'lucide-react';

/**
 * Homepage hero visual — purpose-built for the web (replaces the film
 * port). A CSS phone with the app's real screenshots cycling through
 * the product story (Home → Private Send → Portfolio → Wallets),
 * floating glass feature chips that light up in sync with the screen
 * they belong to, a soft blue glow, and a gentle mouse parallax —
 * all frameless, directly on the hero's textured blue backdrop.
 *
 * Responsive by construction (real CSS, no scaled stage). Reduced
 * motion gets a static composition: Home screen, every chip lit, no
 * float / parallax / cycling. Cycling pauses off-screen and in
 * hidden tabs. Decorative — the headline carries the message.
 */

const SCREENS = [
  '/assets/ss-home.jpg',
  '/assets/ss-private-send.jpg',
  '/assets/ss-portfolio.jpg',
  '/assets/ss-wallets.jpg',
];

const CHIPS = [
  { Icon: Lock, title: 'Private balance', sub: '137 OCT · PVAC encrypted', accent: 'blue', depth: 16 },
  { Icon: ShieldCheck, title: 'Sent privately', sub: 'Stealth transfer · on-device', accent: 'green', depth: 23 },
  { Icon: TrendingUp, title: '+34.48%', sub: 'Portfolio · last 24h', accent: 'green', depth: 20 },
  { Icon: KeyRound, title: 'Encryption key active', sub: 'Generated on-device', accent: 'blue', depth: 14 },
] as const;

const CYCLE_MS = 4200;

export default function HeroVisual() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [inView, setInView] = useState(true);

  /* screen cycling — paused off-screen, in hidden tabs, and for
     reduced-motion visitors (static Home composition) */
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % SCREENS.length);
    }, CYCLE_MS);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), {
      threshold: 0.05,
    });
    io.observe(root);
    return () => io.disconnect();
  }, []);

  /* gentle mouse parallax — layers drift a few px at different depths.
     Lerped in rAF for butter-smooth trailing; fine pointers only. */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const zone: HTMLElement = root.closest('section') ?? root;

    let tx = 0,
      ty = 0,
      cx = 0,
      cy = 0,
      raf = 0,
      live = false,
      inside = false;

    const loop = () => {
      cx += (tx - cx) * 0.055;
      cy += (ty - cy) * 0.055;
      root.style.setProperty('--hv-px', cx.toFixed(3));
      root.style.setProperty('--hv-py', cy.toFixed(3));
      const settled = Math.abs(tx - cx) < 0.002 && Math.abs(ty - cy) < 0.002;
      if (inside || !settled) {
        raf = requestAnimationFrame(loop);
      } else {
        live = false;
      }
    };
    const kick = () => {
      if (!live) {
        live = true;
        raf = requestAnimationFrame(loop);
      }
    };
    const onMove = (e: PointerEvent) => {
      const r = zone.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      inside = true;
      kick();
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      inside = false;
      kick();
    };
    zone.addEventListener('pointermove', onMove);
    zone.addEventListener('pointerleave', onLeave);
    return () => {
      zone.removeEventListener('pointermove', onMove);
      zone.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      className={`hero-visual hv${inView ? ' is-inview' : ''}`}
      ref={rootRef}
      aria-hidden="true"
    >
      <div className="hv-glow" />

      <div className="hv-phone-pos">
        <div className="hv-depth" style={{ ['--hv-depth' as string]: 7 }}>
          <div className="hv-float">
            <div className="hv-phone">
              <div className="hv-screen">
                {SCREENS.map((src, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={src}
                    className={`hv-shot${i === index ? ' is-active' : ''}`}
                    src={src}
                    alt=""
                    draggable={false}
                  />
                ))}
                <div className="hv-camera" />
              </div>
            </div>
          </div>
          <div className="hv-ground" />
        </div>
      </div>

      {CHIPS.map(({ Icon, title, sub, accent, depth }, i) => (
        <div key={title} className={`hv-chip-pos hv-chip-pos--${i}`}>
          <div className="hv-depth" style={{ ['--hv-depth' as string]: depth }}>
            <div className={`hv-chip${i === index ? ' is-active' : ''}`}>
              <span className={`hv-chip-icon hv-chip-icon--${accent}`}>
                <Icon aria-hidden="true" />
              </span>
              <span className="hv-chip-text">
                <span className="hv-chip-title">{title}</span>
                <span className="hv-chip-sub">{sub}</span>
              </span>
            </div>
          </div>
        </div>
      ))}

      <div className="hv-dots">
        {SCREENS.map((src, i) => (
          <span key={src} className={`hv-dot${i === index ? ' is-active' : ''}`} />
        ))}
      </div>
    </div>
  );
}

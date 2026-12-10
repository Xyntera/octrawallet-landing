'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Cpu, Lock, Send, ShieldCheck } from 'lucide-react';

/**
 * Homepage hero visual — OUR OWN sending story, built from the Octra
 * Wallet app's real UI (per Abdurahman's direction: our UI/UX, our
 * animation — not Phantom's or MetaMask's imagery). A CSS phone loops
 * a private send in four beats, all from the app's real screenshots:
 *
 *   1. Home          — ss-home.jpg: public + PVAC-private balances
 *   2. Private Send  — ss-private-send.jpg: the stealth send sheet
 *   3. Sending       — ss-private-send.jpg + an app-styled overlay
 *                      drawn in the app's own visual language (dark
 *                      sheet, blue action colour): spinner ring,
 *                      "Generating PVAC proof" and a progress bar —
 *                      the proof-generating state, our creation
 *   4. Sent          — ss-history.jpg + a "Sent privately" toast in
 *                      the app's style: the transfer in history
 *
 * Floating chips sync to the active beat. Timings follow the motion
 * language extracted from Phantom/MetaMask code (see
 * landing-work-notes): crossfade .6s (MetaMask ticker fade curve),
 * each beat 2.6s, spinner on Phantom's rotate keyframe. Pure CSS/JS
 * on the page — no video files. Reduced motion gets a static Home
 * composition with every chip lit. Cycling pauses off-screen (the
 * .is-inview gate) and in hidden tabs. Mouse parallax kept from the
 * previous hero (lerped rAF, fine pointers only). Decorative — the
 * headline carries the message.
 */

type Beat = {
  screen: string;
  chip: { Icon: typeof Lock; title: string; sub: string; accent: 'blue' | 'green' };
};

const BEATS: Beat[] = [
  {
    screen: '/assets/ss-home.jpg',
    chip: { Icon: Lock, title: 'Private balance', sub: '137 OCT · PVAC encrypted', accent: 'blue' },
  },
  {
    screen: '/assets/ss-private-send.jpg',
    chip: { Icon: Send, title: 'Private Send', sub: 'Stealth · recipient only', accent: 'blue' },
  },
  {
    screen: '/assets/ss-private-send.jpg',
    chip: { Icon: Cpu, title: 'Generating proof', sub: 'PVAC · on your device', accent: 'blue' },
  },
  {
    screen: '/assets/ss-history.jpg',
    chip: { Icon: ShieldCheck, title: 'Sent privately', sub: 'Only they can find it', accent: 'green' },
  },
];

const BEAT_MS = 2600;

export default function HeroVisual() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [inView, setInView] = useState(true);

  /* beat cycling — paused off-screen, in hidden tabs, and for
     reduced-motion visitors (static Home composition) */
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % BEATS.length);
    }, BEAT_MS);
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
                {BEATS.map((beat, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={`${beat.screen}-${i}`}
                    className={`hv-shot${i === index ? ' is-active' : ''}`}
                    src={beat.screen}
                    alt=""
                    draggable={false}
                  />
                ))}

                {/* Beat 3 — the sending state: an overlay drawn in the
                    app's own visual style (dark sheet, blue accent,
                    the app's type) over the Private Send screen */}
                <div className={`hv-send${index === 2 ? ' is-active' : ''}`}>
                  <div className="hv-send-card">
                    <span className="hv-send-spinner" />
                    <strong>Generating PVAC proof</strong>
                    <span className="hv-send-sub">Encrypting on your device…</span>
                    <span className="hv-send-bar">
                      <span className="hv-send-bar-fill" />
                    </span>
                  </div>
                </div>

                {/* Beat 4 — sent: a toast in the app's style over the
                    history screen */}
                <div className={`hv-sent${index === 3 ? ' is-active' : ''}`}>
                  <span className="hv-sent-icon">
                    <Check aria-hidden="true" />
                  </span>
                  <span className="hv-sent-text">
                    <strong>Sent privately</strong>
                    <span>Stealth transfer · only the recipient can find it</span>
                  </span>
                </div>

                <div className="hv-camera" />
              </div>
            </div>
          </div>
          <div className="hv-ground" />
        </div>
      </div>

      {BEATS.map(({ chip }, i) => (
        <div key={chip.title} className={`hv-chip-pos hv-chip-pos--${i}`}>
          <div className="hv-depth" style={{ ['--hv-depth' as string]: 14 + i * 3 }}>
            <div className={`hv-chip${i === index ? ' is-active' : ''}`}>
              <span className={`hv-chip-icon hv-chip-icon--${chip.accent}`}>
                <chip.Icon aria-hidden="true" />
              </span>
              <span className="hv-chip-text">
                <span className="hv-chip-title">{chip.title}</span>
                <span className="hv-chip-sub">{chip.sub}</span>
              </span>
            </div>
          </div>
        </div>
      ))}

      <div className="hv-dots">
        {BEATS.map((beat, i) => (
          <span key={beat.chip.title} className={`hv-dot${i === index ? ' is-active' : ''}`} />
        ))}
      </div>
    </div>
  );
}

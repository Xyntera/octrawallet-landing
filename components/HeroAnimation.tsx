'use client';

import { useEffect, useRef } from 'react';

/**
 * Homepage hero — the 20s product film rebuilt natively in the page.
 *
 * This is a faithful port of the QA'd hero loop (hero.html): the same
 * deterministic timeline function, applied live by requestAnimationFrame
 * to real DOM — phone with the app's real screenshots (home → private
 * send with ring pulse + "Sent privately" toast → portfolio → wallets),
 * right-side captions, then the owl end card. No <video> element.
 *
 * The scene is authored on a fixed 1920×1080 stage (the film's frame)
 * and scaled to the container width, so the composition is pixel-exact
 * at every viewport size. Decorative: the headline beside it carries
 * the message, so the stage is aria-hidden. The loop pauses when the
 * hero is off-screen or the tab is hidden; reduced-motion visitors get
 * the static t=2.5 composition (home + "Private by default.").
 */

/* ---- timeline math — identical to the film's render(t) ---- */
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const easeOutQuint = (x: number) => 1 - Math.pow(1 - x, 5);
const easeInCubic = (x: number) => x * x * x;
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
/* overshoot settle (end-card logo ONLY): rises to ~+7% then settles to 1 */
const easeSettle = (x: number) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};

type El = HTMLElement;

export default function HeroAnimation() {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const phoneWrapRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const homeRef = useRef<HTMLImageElement>(null);
  const sendRef = useRef<HTMLImageElement>(null);
  const portRef = useRef<HTMLImageElement>(null);
  const walRef = useRef<HTMLImageElement>(null);
  const ring1Ref = useRef<HTMLDivElement>(null);
  const ring2Ref = useRef<HTMLDivElement>(null);
  const toastRef = useRef<HTMLDivElement>(null);
  const cap1Ref = useRef<HTMLDivElement>(null);
  const cap2Ref = useRef<HTMLDivElement>(null);
  const cap3Ref = useRef<HTMLDivElement>(null);
  const endcardRef = useRef<HTMLDivElement>(null);
  const owlRef = useRef<HTMLImageElement>(null);
  const endTitleRef = useRef<HTMLDivElement>(null);
  const endSubRef = useRef<HTMLDivElement>(null);
  const endUrlRef = useRef<HTMLSpanElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);
  const fadeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;

    const els = {
      glow: glowRef.current as El,
      phoneWrap: phoneWrapRef.current as El,
      phone: phoneRef.current as El,
      home: homeRef.current as El,
      send: sendRef.current as El,
      port: portRef.current as El,
      wal: walRef.current as El,
      ring1: ring1Ref.current as El,
      ring2: ring2Ref.current as El,
      toast: toastRef.current as El,
      cap1: cap1Ref.current as El,
      cap2: cap2Ref.current as El,
      cap3: cap3Ref.current as El,
      endcard: endcardRef.current as El,
      owl: owlRef.current as El,
      endTitle: endTitleRef.current as El,
      endSub: endSubRef.current as El,
      endUrl: endUrlRef.current as El,
      fade: fadeRef.current as El,
      chips: Array.from(chipsRef.current?.querySelectorAll('.ha-chip') ?? []) as El[],
      lines1: Array.from(cap1Ref.current?.querySelectorAll('.ha-line') ?? []) as El[],
      lines2: Array.from(cap2Ref.current?.querySelectorAll('.ha-line') ?? []) as El[],
      lines3: Array.from(cap3Ref.current?.querySelectorAll('.ha-line') ?? []) as El[],
    };

    /* caption group: lines stagger in (fade-up), group fades out at segment end */
    function captionGroup(groupEl: El, lines: El[], t: number, start: number, end: number) {
      lines.forEach((ln, i) => {
        const p = easeOutQuint(seg(t, start + i * 0.07, start + i * 0.07 + 0.45));
        ln.style.opacity = p.toFixed(4);
        ln.style.transform = `translateY(${((1 - p) * 26).toFixed(2)}px)`;
      });
      const out = 1 - easeInCubic(seg(t, end - 0.35, end));
      groupEl.style.opacity = out.toFixed(4);
      groupEl.style.visibility = t >= start - 0.01 && t < end + 0.01 ? 'visible' : 'hidden';
    }

    /* ring pulse: expands + fades, easeOutCubic */
    function ring(el: El, t: number, start: number) {
      const p = seg(t, start, start + 0.95);
      if (p <= 0 || p >= 1) {
        el.style.opacity = '0';
        return;
      }
      const e = easeOutCubic(p);
      el.style.opacity = (0.85 * (1 - e)).toFixed(4);
      el.style.transform = `scale(${(0.25 + e * 1.55).toFixed(4)})`;
    }

    /* the film's render(t), verbatim */
    function apply(t: number) {
      /* phone: continuous macro push-in + gentle float (never freezes) */
      const push = t < 15 ? 1 + 0.055 * (t / 15) : 1.055;
      const floatY = 9 * Math.sin((2 * Math.PI * t) / 6.5);
      const phoneOut = 1 - easeInCubic(seg(t, 15, 16));
      const phoneScale = push * (0.94 + 0.06 * phoneOut);
      els.phone.style.transform = `rotateY(11deg) rotateX(2deg) scale(${phoneScale.toFixed(4)})`;
      els.phoneWrap.style.transform = `translate(-50%,-50%) translateY(${floatY.toFixed(2)}px)`;
      els.phoneWrap.style.opacity = phoneOut.toFixed(4);
      els.phoneWrap.style.visibility = t < 16.05 ? 'visible' : 'hidden';

      /* glow: condenses slightly as each new screen lands */
      const lands = [0, 5, 10, 12.5];
      let condense = 0;
      for (const L of lands) {
        const p = seg(t, L, L + 0.7);
        if (p > 0 && p < 1) condense = -0.05 * Math.sin(p * Math.PI);
      }
      const glowScale = 1 + condense + 0.02 * Math.sin((2 * Math.PI * t) / 9);
      const glowOp = (0.62 + 0.1 * Math.sin((2 * Math.PI * t) / 11)) * phoneOut;
      els.glow.style.transform = `translate(-50%,-50%) scale(${glowScale.toFixed(4)})`;
      els.glow.style.opacity = glowOp.toFixed(4);

      /* screenshots */
      els.home.style.opacity = t < 6.05 ? '1' : '0';
      els.home.style.transform = 'none';
      const sendP = easeOutQuint(seg(t, 5, 6));
      els.send.style.transform = `translateY(${((1 - sendP) * 100).toFixed(3)}%)`;
      els.send.style.opacity = t < 11.05 ? '1' : '0';
      els.port.style.opacity = easeOutCubic(seg(t, 10, 11)).toFixed(4);
      els.port.style.transform = 'none';
      const walP = easeOutQuint(seg(t, 12.5, 13.3));
      els.wal.style.transform = `translateY(${((1 - walP) * 100).toFixed(3)}%)`;
      els.wal.style.opacity = t >= 12.45 ? '1' : '0';

      /* ring pulse + sent toast (private moment) */
      ring(els.ring1, t, 8.2);
      ring(els.ring2, t, 8.38);
      const toastIn = easeOutQuint(seg(t, 8.6, 8.95));
      const toastOut = 1 - easeInCubic(seg(t, 9.55, 9.85));
      const toastO = Math.min(toastIn, toastOut);
      els.toast.style.opacity = toastO.toFixed(4);
      els.toast.style.transform = `translateX(-50%) translateY(${((1 - toastIn) * 14).toFixed(2)}px)`;

      /* captions */
      captionGroup(els.cap1, els.lines1, t, 0.6, 5);
      captionGroup(els.cap2, els.lines2, t, 5.15, 10);
      captionGroup(els.cap3, els.lines3, t, 10.15, 15);

      /* end card */
      const ecIn = easeOutCubic(seg(t, 15.35, 15.9));
      els.endcard.style.opacity = ecIn.toFixed(4);
      els.endcard.style.visibility = t >= 15.3 ? 'visible' : 'hidden';
      const owlP = seg(t, 15.7, 17.0);
      const owlS = 0.78 + 0.22 * easeSettle(owlP);
      els.owl.style.transform = `scale(${owlS.toFixed(4)})`;
      els.owl.style.opacity = easeOutCubic(seg(t, 15.7, 16.15)).toFixed(4);
      const tiP = easeOutQuint(seg(t, 16.85, 17.3));
      els.endTitle.style.opacity = tiP.toFixed(4);
      els.endTitle.style.transform = `translateY(${((1 - tiP) * 24).toFixed(2)}px)`;
      const suP = easeOutQuint(seg(t, 17.2, 17.65));
      els.endSub.style.opacity = suP.toFixed(4);
      els.endSub.style.transform = `translateY(${((1 - suP) * 16).toFixed(2)}px)`;
      const track = 0.32 * (1 - easeOutQuint(seg(t, 17.2, 18.2)));
      els.endUrl.style.letterSpacing = track.toFixed(4) + 'em';
      els.chips.forEach((ch, i) => {
        const p = easeOutQuint(seg(t, 17.55 + i * 0.07, 17.55 + i * 0.07 + 0.4));
        ch.style.opacity = p.toFixed(4);
        ch.style.transform = `translateY(${((1 - p) * 14).toFixed(2)}px)`;
      });

      /* global loop fade */
      const fadeIn = 1 - easeOutCubic(seg(t, 0, 0.5));
      const fadeOut = easeInCubic(seg(t, 19.3, 20));
      els.fade.style.opacity = Math.max(fadeIn, fadeOut).toFixed(4);
    }

    /* scale the 1920×1080 stage to the container width */
    const fit = () => {
      stage.style.transform = `scale(${root.clientWidth / 1920})`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(root);

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      apply(2.5); /* static home composition */
      return () => ro.disconnect();
    }

    let acc = 0;
    let last = performance.now();
    let raf = 0;
    let inView = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { threshold: 0.05 },
    );
    io.observe(root);

    const tick = (now: number) => {
      /* clamp the delta: rAF is suspended in hidden tabs, so a huge
         delta on return must not jump the timeline */
      const dt = Math.min(now - last, 100);
      last = now;
      if (inView && !document.hidden) acc += dt;
      apply((acc % 20000) / 1000);
      raf = requestAnimationFrame(tick);
    };
    apply(0);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return (
    <div className="hero-video" ref={rootRef} aria-hidden="true">
      <div className="ha-stage" ref={stageRef}>
        <div className="ha-glow" ref={glowRef} />

        <div className="ha-phone-wrap" ref={phoneWrapRef}>
          <div className="ha-phone" ref={phoneRef}>
            <div className="ha-screen">
              {/* eslint-disable @next/next/no-img-element */}
              <img className="ha-shot" ref={homeRef} src="/assets/ss-home.jpg" alt="" />
              <img className="ha-shot ha-layered" ref={sendRef} src="/assets/ss-private-send.jpg" alt="" />
              <img className="ha-shot ha-layered" ref={portRef} src="/assets/ss-portfolio.jpg" alt="" />
              <img className="ha-shot ha-layered" ref={walRef} src="/assets/ss-wallets.jpg" alt="" />
              {/* eslint-enable @next/next/no-img-element */}
              <div className="ha-ring" ref={ring1Ref} />
              <div className="ha-ring" ref={ring2Ref} />
              <div className="ha-toast" ref={toastRef}>
                <span className="ha-dot" />
                Sent privately
              </div>
            </div>
          </div>
        </div>

        <div className="ha-caps" ref={cap1Ref}>
          <div className="ha-line">Private</div>
          <div className="ha-line">by default.</div>
        </div>
        <div className="ha-caps" ref={cap2Ref}>
          <div className="ha-line">Stealth transfers.</div>
          <div className="ha-line">Encrypted balances.</div>
          <div className="ha-line">All on-device.</div>
        </div>
        <div className="ha-caps" ref={cap3Ref}>
          <div className="ha-line">Live portfolio.</div>
          <div className="ha-line">Multi-wallet.</div>
        </div>

        <div className="ha-endcard" ref={endcardRef}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="ha-owl" ref={owlRef} src="/assets/owl-logo.png" alt="" />
          <div className="ha-end-title" ref={endTitleRef}>
            Yours forever.
          </div>
          <div className="ha-end-sub" ref={endSubRef}>
            Free &middot; Open source &middot;{' '}
            <span className="ha-url" ref={endUrlRef}>
              octrawallet.com
            </span>
          </div>
          <div className="ha-chips" ref={chipsRef}>
            <div className="ha-chip">Android</div>
            <div className="ha-chip">Windows</div>
            <div className="ha-chip">macOS</div>
            <div className="ha-chip">Linux</div>
          </div>
        </div>

        <div className="ha-fade" ref={fadeRef} />
      </div>
    </div>
  );
}

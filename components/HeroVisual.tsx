'use client';

import { useEffect, useRef, useState } from 'react';
import SignatureMotion from './SignatureMotion';
import OctLogo from './OctLogo';
import Image from 'next/image';
import {
  ArrowUpRight, BarChart3, Check, Clock, Cpu, FileDown, Globe, History,
  Home, LayoutList, Lock, LockKeyhole, LockOpen, Menu, Send, ShieldCheck, Users,
} from 'lucide-react';

/**
 * Homepage hero visual — a fully CODE-BUILT Octra Wallet phone.
 * No screenshots, no video file: the app's home UI is recreated in
 * HTML/CSS from the real app (black field, blue Public Balance card,
 * green Private Balance card, action circles, bottom tab bar) and a
 * timed choreography — the "video builder" trick — plays a private
 * send inside it, beat by beat:
 *
 *   0 Home idle        balances + actions, PVAC core active
 *   1 Tap              Private Send button press state + ripple
 *   2 Sheet + typing   Private Send sheet rises, recipient types in
 *   3 Amount + tap     amount types in, "Send Privately" presses
 *   4 Proof            Generating PVAC proof: spinner, steps tick,
 *                      progress bar — all on-device
 *   5 Sent             check draw, "Sent privately", private
 *                      balance counts down 137.04625 → 112.04625 OCT
 *
 * One synced glass chip per beat. Chips sit OUTSIDE the phone
 * silhouette on desktop and in a reserved slot below the phone on
 * mobile — they can never overlap phone content (the collision in
 * Abdurahman's phone screenshot is fixed by design). Pauses
 * off-screen / hidden tab; reduced motion gets the static premium
 * phone. Decorative — the headline carries the message.
 */


/* timeline (ms) — beat boundaries */
const CUTS = [0, 2400, 3300, 5200, 6600, 9200, 11600];
const TOTAL = CUTS[CUTS.length - 1];

const RECIPIENT = 'oct4XJpBgiUY8…aXXP';
const AMOUNT = '25.000000';
const BAL_START = 137.04625;
const BAL_END = 112.04625;

function beatAt(t: number) {
  for (let i = CUTS.length - 2; i >= 0; i--) if (t >= CUTS[i]) return i;
  return 0;
}
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (v: number) => 1 - Math.pow(1 - v, 3);

export default function HeroVisual() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(0);
  const [inView, setInView] = useState(true);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setReduced(true);
      return;
    }
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(100, now - last);
      last = now;
      if (!document.hidden) setT((v) => (v + dt) % TOTAL);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.05 });
    io.observe(root);
    return () => io.disconnect();
  }, []);

  /* freeze the clock while off-screen */
  const frozen = useRef(0);
  useEffect(() => { if (!inView) frozen.current = t; }, [inView]); // eslint-disable-line react-hooks/exhaustive-deps
  const time = reduced ? 0 : inView ? t : frozen.current;

  const beat = beatAt(time);
  const beatT = time - CUTS[beat];
  const beatDur = CUTS[beat + 1] - CUTS[beat];
  const p = clamp01(beatT / beatDur);

  const sheetUp = beat >= 2 && beat <= 5;
  const recipientChars = beat < 2 ? 0 : beat === 2 ? Math.floor(clamp01((beatT - 500) / 1200) * RECIPIENT.length) : RECIPIENT.length;
  const amountChars = beat < 3 ? 0 : beat === 3 ? Math.floor(clamp01(beatT / 900) * AMOUNT.length) : AMOUNT.length;
  const proofP = beat === 4 ? clamp01(beatT / (beatDur - 250)) : beat > 4 ? 1 : 0;
  const proofStep = proofP < 0.36 ? 0 : proofP < 0.72 ? 1 : 2;
  const balance = beat < 5 ? BAL_START : BAL_START + (BAL_END - BAL_START) * easeOut(clamp01(beatT / 1100));

  const actions = [
    { Icon: ArrowUpRight, label: 'Send' },
    { Icon: FileDown, label: 'Receive' },
    { Icon: LockKeyhole, label: 'Encrypt' },
    { Icon: LockOpen, label: 'Decrypt' },
  ];
  const actions2 = [
    { Icon: Send, label: 'Private Send', hot: true },
    { Icon: History, label: 'Claims' },
    { Icon: Users, label: 'Bulk' },
    { Icon: LayoutList, label: 'Wallets' },
  ];

  return (
    <div className={`hero-visual cp beat-${beat}${inView ? ' is-inview' : ''}`} ref={rootRef} aria-hidden="true">
      <div className="hv-field" />
      <SignatureMotion file="01-balances.svg" eager className="hv-signature"
        alt="Animated illustration of public and PVAC-encrypted private balances side by side" />
      <div className="hv-particles">{Array.from({length:10}).map((_,i)=>(<span key={i} className={`hv-particle hv-particle--${i}`} />))}</div>
      <svg className="hv-ring" viewBox="0 0 200 200"><circle className="hv-ring-track" cx="100" cy="100" r="92"/><circle className="hv-ring-arc" cx="100" cy="100" r="92"/></svg>
      <div className="cp-stage">
        <div className="cp-float">
          <div className="cp-phone">
            <div className="cp-screen">
              {/* status bar */}
              <div className="cp-status">
                <span>9:41</span>
                <span className="cp-status-icons">
                  <span className="cp-sig"><i /><i /><i /><i /></span>
                  <span className="cp-batt"><i /></span>
                </span>
              </div>
              {/* app header */}
              <div className="cp-appbar">
                <Menu className="cp-appbar-icon" />
                <Image src="/assets/owl-logo.png" alt="" width={30} height={30} className="cp-owl" />
                <LayoutList className="cp-appbar-icon" />
              </div>
              <div className="cp-title">Octra</div>

              <div className="cp-card cp-card--public">
                <span className="cp-card-label"><OctLogo size={17} className="oct-logo--oncolor" /> Public Balance</span>
                <span className="cp-card-amount">1139.674088 <small>OCT</small></span>
              </div>
              <div className="cp-card cp-card--private">
                <span className="cp-card-label"><Lock /> Private Balance</span>
                <span className="cp-card-amount">{balance.toFixed(5)} <small>OCT</small></span>
                <span className="cp-card-shine" />
              </div>
              <div className="cp-core">Native PVAC core active</div>

              <div className="cp-actions">
                {actions.map(({ Icon, label }) => (
                  <span key={label} className="cp-action">
                    <span className="cp-action-circle"><Icon /></span>
                    <span className="cp-action-label">{label}</span>
                  </span>
                ))}
              </div>
              <div className="cp-actions">
                {actions2.map(({ Icon, label, hot }) => (
                  <span key={label} className="cp-action">
                    <span className={`cp-action-circle${hot && beat === 1 ? ' is-pressed' : ''}`}>
                      <Icon />
                      {hot && beat === 1 && <span className="cp-ripple" />}
                    </span>
                    <span className="cp-action-label">{label}</span>
                  </span>
                ))}
              </div>

              {/* bottom tab bar */}
              <div className="cp-tabbar">
                <span className="cp-tab is-active"><Home /><span>Home</span></span>
                <span className="cp-tab"><BarChart3 /><span>Portfolio</span></span>
                <span className="cp-tab"><Clock /><span>History</span></span>
              </div>

              {/* scrim + Private Send sheet */}
              <div className={`cp-scrim${sheetUp ? ' is-up' : ''}`} />
              <div className={`cp-sheet${sheetUp ? ' is-up' : ''}`}>
                <span className="cp-sheet-grab" />
                {beat <= 3 && (
                  <>
                    <strong className="cp-sheet-title">Private Send</strong>
                    <span className="cp-sheet-desc">
                      Send from encrypted balance using native stealth transfer preparation.
                    </span>
                    <span className={`cp-field${beat === 2 ? ' is-focus' : ''}`}>
                      {recipientChars > 0
                        ? <span className="cp-field-value">{RECIPIENT.slice(0, recipientChars)}{beat === 2 && <i className="cp-caret" />}</span>
                        : <span className="cp-field-ph">Recipient Octra address</span>}
                    </span>
                    <span className={`cp-field${beat === 3 ? ' is-focus' : ''}`}>
                      {amountChars > 0
                        ? <span className="cp-field-value">{AMOUNT.slice(0, amountChars)} OCT{beat === 3 && p < 0.75 && <i className="cp-caret" />}</span>
                        : <span className="cp-field-ph">Amount in OCT</span>}
                    </span>
                    <span className={`cp-send-btn${beat === 3 && p > 0.78 ? ' is-pressed' : ''}`}>
                      Send Privately
                      {beat === 3 && p > 0.78 && <span className="cp-ripple cp-ripple--btn" />}
                    </span>
                  </>
                )}
                {beat === 4 && (
                  <div className="cp-proof">
                    <span className="cp-proof-spinner" />
                    <strong>Generating PVAC proof</strong>
                    <span className="cp-proof-sub">Encrypting on your device…</span>
                    <span className="cp-proof-steps">
                      {['Encrypt amount', 'Build stealth output', 'Sign locally'].map((s, i) => (
                        <span key={s} className={`cp-proof-step${i < proofStep || proofP >= 1 ? ' is-done' : i === proofStep ? ' is-now' : ''}`}>
                          <span className="cp-proof-tick"><Check /></span>{s}
                        </span>
                      ))}
                    </span>
                    <span className="cp-proof-bar"><span style={{ width: `${Math.round(proofP * 100)}%` }} /></span>
                  </div>
                )}
                {beat === 5 && (
                  <div className="cp-sent">
                    <span className="cp-sent-ring">
                      <svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" /><path d="M15 27l7.5 7.5L37 19" /></svg>
                    </span>
                    <strong>Sent privately</strong>
                    <span className="cp-sent-sub">25 OCT · stealth transfer<br />Only the recipient can find it</span>
                  </div>
                )}
              </div>

              <div className="cp-camera" />
            </div>
          </div>
          <div className="cp-ground" />
        </div>

        <div className="hv-sticker hv-sticker--balance">
          <span className="hv-sticker-kicker"><OctLogo size={15} /> Private · PVAC</span>
          <strong>{balance.toFixed(5)} OCT</strong>
          <span className="hv-sticker-sub">encrypted · only you · demo</span>
        </div>
        <div className={`hv-sticker hv-sticker--proof${beat>=4?' is-on':''}`}>
          <span className="hv-sticker-kicker hv-sticker-kicker--green"><ShieldCheck /> Zero-knowledge</span>
          <strong>{beat===5?'Sent privately ✓':'Proof generating…'}</strong>
          <span className="hv-sticker-sub">{beat===5?'only they can find it':'on your device'}</span>
        </div>
        <div className={`hv-stealth${beat>=1&&beat<=3?' is-on':''}`}>STEALTH SEND ↗</div>
        <div className={`hv-burst${beat===5?' is-on':''}`}>{Array.from({length:12}).map((_,i)=>(<span key={i} style={{transform:`rotate(${i*30}deg)`}} />))}</div>
      </div>
    </div>
  );
}

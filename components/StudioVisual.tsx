'use client';

import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, FileCode, Loader2 } from 'lucide-react';

/**
 * OctraStudio hero visual — a fully CODE-BUILT animated IDE.
 * No screenshot: the workbench is drawn in HTML/CSS and a timed
 * choreography plays the real Studio workflow, beat by beat:
 *
 *   0 Write     AML lines type into the editor, caret blinking
 *   1 Compile   octra_compileAml on the node, progress, bytecode
 *   2 Deploy    fee shown, signing locally, payload submitted
 *   3 Live      program deployed, circle opens in the browser
 *
 * Pauses off-screen / hidden tab; reduced motion gets the static
 * finished state. Decorative — the copy carries the message.
 */

const CUTS = [0, 3600, 6400, 8800, 11800];
const TOTAL = CUTS[CUTS.length - 1];

const LINES = [
  <><span className="tok-kw">Program</span> <span className="tok-type">Token</span> {'{'}</>,
  <>{'  '}<span className="tok-kw">state</span> {'{'} total_supply: <span className="tok-type">u64</span>,</>,
  <>{'          '}balances: <span className="tok-type">map</span>&lt;<span className="tok-type">address</span>, <span className="tok-type">u64</span>&gt; {'}'}</>,
  <>{'  '}<span className="tok-kw">constructor</span>(supply: <span className="tok-type">u64</span>) {'{'}</>,
  <>{'    '}self.total_supply = supply</>,
  <>{'    '}self.balances[caller] = supply</>,
  <>{'  }'}</>,
  <>{'  '}<span className="tok-kw">pub fn</span> <span className="tok-fn">transfer</span>(to: <span className="tok-type">address</span>, amt: <span className="tok-type">u64</span>) {'{'}</>,
  <>{'    '}<span className="tok-cm">{'// nothing leaves the device unsigned'}</span></>,
  <>{'  }'}</>,
  <>{'}'}</>,
];

function beatAt(t: number) {
  for (let i = CUTS.length - 2; i >= 0; i--) if (t >= CUTS[i]) return i;
  return 0;
}
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export default function StudioVisual() {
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

  const frozen = useRef(0);
  useEffect(() => { if (!inView) frozen.current = t; }, [inView]); // eslint-disable-line react-hooks/exhaustive-deps
  const time = reduced ? TOTAL - 1 : inView ? t : frozen.current;

  const beat = beatAt(time);
  const beatT = time - CUTS[beat];
  const beatDur = CUTS[beat + 1] - CUTS[beat];
  const p = clamp01(beatT / beatDur);

  const visibleLines = beat === 0
    ? Math.max(1, Math.floor(clamp01(beatT / (beatDur - 400)) * LINES.length))
    : LINES.length;
  const compileP = beat === 1 ? clamp01(beatT / (beatDur - 300)) : beat > 1 ? 1 : 0;

  const status = [
    { label: 'Writing main.aml — token template', cls: 'is-write' },
    { label: `Compiling on node · octra_compileAml · ${Math.round(compileP * 100)}%`, cls: 'is-compile' },
    { label: 'Deploy payload ready · signing locally · fee 0.204 OCT', cls: 'is-deploy' },
    { label: 'Compiled on node · 3,912 bytes · program live on devnet', cls: 'is-live' },
  ][beat];

  return (
    <div
      className={`ide-mock mg-ide beat-${beat}${inView ? ' is-inview' : ''}`}
      ref={rootRef}
      aria-hidden="true"
    >
      <div className="ide-titlebar">
        <span className="ide-dot" /><span className="ide-dot" /><span className="ide-dot" />
        <span className="ide-title">OctraStudio — token project</span>
        <span className="ide-net">devnet</span>
      </div>
      <div className="ide-body">
        <div className="ide-side">
          <div className={`ide-file${beat <= 1 ? ' active' : ''}`}><FileCode className="icon-sm" /> main.aml</div>
          <div className="ide-file"><FileCode className="icon-sm" /> interfaces/IOCS01.aml</div>
          <div className="ide-side-label">Templates</div>
          <div className="ide-file dim">vault · escrow · multisig</div>
          <div className="ide-file dim">amm · empty</div>
          <div className="ide-side-label">Workflow</div>
          {['Write AML', 'Compile on node', 'Deploy', 'Open circle'].map((s, i) => (
            <div key={s} className={`ide-step${i < beat ? ' is-done' : i === beat ? ' is-now' : ''}`}>
              <span className="ide-step-dot" />{s}
            </div>
          ))}
        </div>
        <div className="ide-editor">
          <pre className="ide-code"><code>
            {LINES.slice(0, visibleLines).map((line, i) => (
              <span key={i} className="ide-line">
                <span className="ide-lineno">{i + 1}</span>{line}
                {beat === 0 && i === visibleLines - 1 && <i className="ide-caret" />}
                {'\n'}
              </span>
            ))}
          </code></pre>
          {beat >= 1 && (
            <div className="ide-console">
              <span className="ide-console-head">Node compiler</span>
              <span className="ide-console-bar"><span style={{ transform: `scaleX(${compileP})` }} /></span>
              <span className="ide-console-line">
                {beat === 1 && <>octra_compileAml → bytecode + ABI…</>}
                {beat === 2 && <>bytecode 3,912 bytes · ABI ready · deploy payload built</>}
                {beat === 3 && <>program_deploy confirmed · address computed before signing</>}
              </span>
            </div>
          )}
          {beat === 3 && (
            <div className="ide-live-chip">
              <CheckCircle2 className="icon-sm" /> Circle live — open it in the built-in browser
            </div>
          )}
        </div>
      </div>
      <div className="ide-status">
        <span className={`ide-ok ${status.cls}`}>
          {beat === 1 || beat === 2
            ? <Loader2 className="icon-sm ide-spin" />
            : <CheckCircle2 className="icon-sm" />}
          {status.label}
        </span>
        <span className={`ide-deploy${beat === 2 ? ' is-pressed' : ''}${beat === 3 ? ' is-done' : ''}`}>
          {beat === 3 ? 'Deployed ✓' : 'Deploy — 0.204 OCT'}
        </span>
      </div>
      <div className="ide-progress" aria-hidden="true">
        <span style={{ transform: `scaleX(${clamp01(time / TOTAL)})` }} />
      </div>
    </div>
  );
}

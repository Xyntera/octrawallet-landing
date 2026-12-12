'use client';
import { useEffect, useRef, useState } from 'react';
import OctLogo from './OctLogo';

/**
 * Live OCT price from CoinGecko's public endpoint (coin id: octra).
 * No API key in client code. Honest states only: dash when
 * unavailable, "stale" label when the quote is old or a refresh
 * fails — never a fabricated number. Refreshes every 60s while
 * the tab is visible; 7-day sparkline refreshes every 5min.
 */
type Quote = { usd: number; change: number; at: number };
export default function LivePrice() {
  const [q, setQ] = useState<Quote | null>(null);
  const [stale, setStale] = useState(false);
  const [points, setPoints] = useState<number[]>([]);
  const lastOk = useRef(0);

  useEffect(() => {
    let alive = true;
    async function price() {
      if (document.hidden) return;
      try {
        const r = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=octra&vs_currencies=usd&include_24hr_change=true&include_last_updated_at=true',
          { signal: AbortSignal.timeout(10000), cache: 'no-store' });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const j = await r.json();
        const o = j?.octra;
        if (!alive || typeof o?.usd !== 'number') throw new Error('bad payload');
        lastOk.current = Date.now();
        setQ({ usd: o.usd, change: o.usd_24h_change ?? 0, at: (o.last_updated_at ?? 0) * 1000 });
        setStale(Date.now() - (o.last_updated_at ?? 0) * 1000 > 10 * 60 * 1000);
      } catch { if (alive && lastOk.current) setStale(true); }
    }
    async function chart() {
      if (document.hidden) return;
      try {
        const r = await fetch('https://api.coingecko.com/api/v3/coins/octra/market_chart?vs_currency=usd&days=7',
          { signal: AbortSignal.timeout(10000), cache: 'no-store' });
        if (!r.ok) return;
        const j = await r.json();
        const pts = (j?.prices ?? []).map((p: [number, number]) => p[1]).filter((v: number) => typeof v === 'number');
        if (alive && pts.length > 2) setPoints(pts);
      } catch { /* sparkline simply absent */ }
    }
    price(); chart();
    const a = setInterval(price, 60000);
    const b = setInterval(chart, 300000);
    return () => { alive = false; clearInterval(a); clearInterval(b); };
  }, []);

  const spark = (() => {
    if (points.length < 3) return null;
    const min = Math.min(...points), max = Math.max(...points), span = max - min || 1;
    const d = points.map((v, i) => `${(i / (points.length - 1)) * 72},${22 - ((v - min) / span) * 20}`).join(' ');
    return (
      <svg className="live-spark" viewBox="0 0 72 24" aria-hidden="true">
        <polyline points={d} fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  })();

  return (
    <p className="live-price" aria-label={q ? `OCT live price ${q.usd} US dollars, 24 hour change ${q.change.toFixed(2)} percent, source CoinGecko${stale ? ', stale' : ''}` : 'OCT live price unavailable'}>
      <OctLogo size={16} />
      <strong>OCT</strong>
      {q ? (
        <>
          <span className="live-price-usd">${q.usd < 0.01 ? q.usd.toFixed(6) : q.usd.toFixed(4)}</span>
          <span className={q.change >= 0 ? 'live-up' : 'live-down'}>
            {q.change >= 0 ? '▲' : '▼'} {Math.abs(q.change).toFixed(2)}% 24h
          </span>
          {spark}
          <span className="live-src">{stale ? 'stale · CoinGecko' : 'CoinGecko'}</span>
        </>
      ) : (
        <span className="live-price-usd">—</span>
      )}
    </p>
  );
}

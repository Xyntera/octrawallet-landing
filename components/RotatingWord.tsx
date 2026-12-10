'use client';

import { useEffect, useState } from 'react';

/**
 * The rotating word in the hero headline (Rainbow's device, pointed at
 * privacy instead of assets): "Private balances / transfers /
 * computation." One word swaps every 2.6s with a soft blur-rise; the
 * incoming word re-mounts (key change) so the CSS animation replays.
 * Reduced-motion visitors get the first word, static. The full phrase
 * is exposed to screen readers via the visually hidden text, and the
 * rotating span itself is aria-hidden so it never stutters.
 */
const WORDS = ['balances', 'transfers', 'computation'] as const;
const CYCLE_MS = 2600;

export default function RotatingWord() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % WORDS.length);
    }, CYCLE_MS);
    return () => window.clearInterval(id);
  }, []);

  return (
    <>
      <span className="sr-only">balances, transfers and computation</span>
      <span className="rot-word" aria-hidden="true" key={WORDS[index]}>
        {WORDS[index]}
      </span>
    </>
  );
}

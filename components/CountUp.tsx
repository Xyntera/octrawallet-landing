'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Trust-strip numeral that counts up once when scrolled into view.
 * SSR / no-JS / reduced-motion all show the final true value;
 * the animation only runs client-side, transform-free (text),
 * with tabular numerals so nothing shifts.
 */
export default function CountUp({
  value, suffix = '', decimals = 0,
}: {
  value: number; suffix?: string; decimals?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(value);
  const ran = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || ran.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || ran.current) return;
      ran.current = true;
      io.disconnect();
      const start = performance.now();
      const dur = 1100;
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        setShown(value * eased);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [value]);

  return (
    <strong ref={ref}>
      {shown.toFixed(decimals)}{suffix}
    </strong>
  );
}

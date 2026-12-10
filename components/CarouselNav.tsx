'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Prev / next controls for a homepage carousel (Phantom's small
 * circular buttons at the top-right of a section). Scrolls the
 * target carousel by roughly one card width; native scroll-snap
 * settles it onto the next card. Purely a convenience — the
 * carousel is fully swipe/scroll usable without JS.
 */
export default function CarouselNav({ targetId, label }: { targetId: string; label: string }) {
  const scroll = (dir: 1 | -1) => {
    const el = document.getElementById(targetId);
    if (!el) return;
    const card = el.querySelector<HTMLElement>(':scope > *');
    const step = card ? card.offsetWidth + 20 : 640;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * step, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <div className="ph-nav" aria-label={`${label} carousel controls`}>
      <button type="button" onClick={() => scroll(-1)} aria-label={`Previous — ${label}`}>
        <ChevronLeft aria-hidden="true" />
      </button>
      <button type="button" onClick={() => scroll(1)} aria-label={`Next — ${label}`}>
        <ChevronRight aria-hidden="true" />
      </button>
    </div>
  );
}

'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const reveal = (el: Element) => el.classList.add('visible');
    const pending = new Set<Element>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            reveal(e.target);
            pending.delete(e.target);
            observer.unobserve(e.target);
          }
        });
      },
      { threshold: 0, rootMargin: '0px 0px -8px 0px' }
    );

    const watch = (root: ParentNode) => {
      root.querySelectorAll('.reveal:not(.visible)').forEach((el) => {
        if (!pending.has(el)) {
          pending.add(el);
          observer.observe(el);
        }
      });
    };

    watch(document);

    // Streamed or client-inserted content arrives after the first
    // pass — observe it as it lands instead of missing it forever.
    const mutation = new MutationObserver((records) => {
      records.forEach((r) => {
        r.addedNodes.forEach((n) => {
          if (n instanceof Element) {
            if (n.classList.contains('reveal')) {
              if (!pending.has(n)) {
                pending.add(n);
                observer.observe(n);
              }
            }
            watch(n);
          }
        });
      });
    });
    mutation.observe(document.body, { childList: true, subtree: true });

    // Safety net: nothing may stay hidden. If anything is still
    // unrevealed shortly after mount (observer edge cases, tall
    // elements, bfcache restores), reveal everything.
    const safety = window.setTimeout(() => {
      document.querySelectorAll('.reveal:not(.visible)').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight + 240) reveal(el);
      });
    }, 1200);

    return () => {
      observer.disconnect();
      mutation.disconnect();
      window.clearTimeout(safety);
    };
  }, [pathname]);

  return null;
}

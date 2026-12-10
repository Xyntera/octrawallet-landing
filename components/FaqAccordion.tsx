'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FaqItem {
  q: string;
  a: string;
}

export default function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  return (
    <div className="faq-list" role="list">
      {items.map(({ q, a }, i) => (
        <div
          key={i}
          className={`faq-item${openIdx === i ? ' open' : ''}`}
          role="listitem"
        >
          <button
            type="button"
            className="faq-summary"
            onClick={() => setOpenIdx(openIdx === i ? null : i)}
            aria-expanded={openIdx === i}
            aria-controls={`faq-panel-${i}`}
            id={`faq-button-${i}`}
          >
            <span>{q}</span>
            <ChevronDown aria-hidden="true" />
          </button>
          <p className="faq-body" id={`faq-panel-${i}`} role="region" aria-labelledby={`faq-button-${i}`} hidden={openIdx !== i}>{a}</p>
        </div>
      ))}
    </div>
  );
}

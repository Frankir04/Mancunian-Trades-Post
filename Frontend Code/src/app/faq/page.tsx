'use client';

import { useState } from 'react';

type QA = { q: string; a: string };

const QAS: QA[] = [
  { q: 'Is Mancunian free for homeowners?', a: 'Yes. Homeowners use the service for free. Tradespeople can upgrade to Plus or Pro for AI tools and more leads.' },
  { q: 'How do I get matched with tradespeople?', a: 'Post a job, and our matching suggests suitable, local pros. You’ll see a shortlist with reasons for each match.' },
  { q: 'Are tradespeople vetted?', a: 'We prioritise verified profiles, reviews, and responsiveness. We encourage due diligence and provide safety tips in-app.' },
  { q: 'Can I change my plan later?', a: 'Yes. You can upgrade or downgrade at any time. Changes take effect immediately and are reflected in your capabilities.' },
];

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section>
      <h1>Frequently Asked Questions</h1>
      <div className="grid-2">
        {QAS.map((item, idx) => (
          <div className="card" key={item.q}>
            <button aria-expanded={open === idx} onClick={() => setOpen(open === idx ? null : idx)} className="btn-secondary" style={{ width: '100%', textAlign: 'left' }}>{item.q}</button>
            {open === idx && <p style={{ marginTop: 8 }}>{item.a}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}

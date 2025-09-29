'use client';

import { useMemo, useState } from 'react';
import { useCapabilities } from '../../../../lib/useCapabilities';

export default function ReviewResponderPage() {
  const traderId = 'tr_demo';
  const { data: caps, loading, error } = useCapabilities(traderId);

  const [review, setReview] = useState('Great job, arrived on time and fixed it quickly.');
  const [tone, setTone] = useState<'friendly' | 'professional' | 'apologetic'>('friendly');
  const [reply, setReply] = useState('');

  // loaded by hook

  const level = useMemo<'none' | 'basic' | 'full'>(() => {
    if (!caps?.capabilities?.quoteBuilderAI) return 'none';
    return caps?.capabilities?.profileAI ? 'full' : 'basic';
  }, [caps]);

  function generate() {
    const base = tone === 'apologetic'
      ? 'Thanks for the feedback and apologies for any inconvenience.'
      : tone === 'professional'
      ? 'Thank you for your review.'
      : 'Thanks so much for your kind words!';
    const extra = level === 'full'
      ? ' We stand by our work and offer a 12-month workmanship warranty.'
      : ' We appreciate your support.';
    setReply(`${base} ${extra} — ${review.slice(0, 160)}${review.length > 160 ? '…' : ''}`);
  }

  if (loading) return <section><h1>AI Review Responder</h1><p>Loading…</p></section>;
  if (level === 'none') return (
    <section>
      <h1>AI Review Responder</h1>
      {error && <p style={{ color: '#ff9ea3' }}>{error}</p>}
      <div className="card"><p>Available on Plus and Pro plans.</p><div className="cta-row"><a className="btn" href="/pricing">Upgrade to unlock</a></div></div>
    </section>
  );

  return (
    <section>
      <h1>AI Review Responder {level === 'full' ? '(Full)' : '(Basic)'}</h1>
      <div className="grid-2">
        <div className="card">
          <label><div>Customer review</div><textarea style={{ width: '100%', minHeight: 120 }} value={review} onChange={e => setReview(e.target.value)} /></label>
          <label><div>Tone</div>
            <select value={tone} onChange={e => setTone(e.target.value as any)}>
              <option value="friendly">Friendly</option>
              <option value="professional">Professional</option>
              <option value="apologetic">Apologetic</option>
            </select>
          </label>
          <div className="cta-row" style={{ marginTop: 12 }}>
            <button className="btn" onClick={generate}>Generate Reply</button>
            {level === 'basic' && <a className="btn-secondary" href="/pricing">Unlock Full on Pro</a>}
          </div>
        </div>
        <div className="card">
          <h2>Suggested Reply</h2>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{reply || 'Enter a review, choose tone, and generate.'}</pre>
        </div>
      </div>
    </section>
  );
}

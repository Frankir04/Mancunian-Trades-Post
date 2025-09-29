'use client';

import { useMemo, useState } from 'react';
import { useCapabilities } from '../../../../lib/useCapabilities';

export default function ProfileAssistantPage() {
  const traderId = 'tr_demo';
  const { data: caps, loading, error } = useCapabilities(traderId);

  const [about, setAbout] = useState('We are a family-run plumbing business serving Greater Manchester.');
  const [specialties, setSpecialties] = useState('Boiler installs, leak repairs, bathroom fitting');
  const [tone, setTone] = useState<'concise' | 'detailed'>('concise');
  const [suggested, setSuggested] = useState('');

  // loaded by hook

  const allowed = useMemo(() => !!caps?.capabilities?.profileAI, [caps]);

  function generate() {
    const bullet = tone === 'concise';
    const base = bullet
      ? `• ${about}\n• Specialties: ${specialties}\n• Areas: Manchester\n• Guarantee: 12-month workmanship warranty`
      : `${about} We specialise in ${specialties}. We cover Manchester and nearby areas. All work includes a 12-month workmanship warranty. Contact us for a fast, friendly quote.`;
    setSuggested(base);
  }

  if (loading) return <section><h1>AI Profile Assistant</h1><p>Loading…</p></section>;
  if (!allowed) return (
    <section>
      <h1>AI Profile Assistant</h1>
      {error && <p style={{ color: '#ff9ea3' }}>{error}</p>}
      <div className="card"><p>Available with Pro plan for full access.</p><div className="cta-row"><a className="btn" href="/pricing">Upgrade to Pro</a></div></div>
    </section>
  );

  return (
    <section>
      <h1>AI Profile Assistant (Pro)</h1>
      <div className="grid-2">
        <div className="card">
          <label><div>About your business</div><textarea style={{ width: '100%', minHeight: 120 }} value={about} onChange={e => setAbout(e.target.value)} /></label>
          <label><div>Specialties</div><input value={specialties} onChange={e => setSpecialties(e.target.value)} /></label>
          <label><div>Style</div>
            <select value={tone} onChange={e => setTone(e.target.value as any)}>
              <option value="concise">Concise (bulleted)</option>
              <option value="detailed">Detailed (paragraph)</option>
            </select>
          </label>
          <div className="cta-row" style={{ marginTop: 12 }}>
            <button className="btn" onClick={generate}>Generate Profile Copy</button>
          </div>
        </div>
        <div className="card">
          <h2>Suggested Copy</h2>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{suggested || 'Fill inputs and click Generate.'}</pre>
        </div>
      </div>
    </section>
  );
}

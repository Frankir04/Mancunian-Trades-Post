'use client';

import { useState } from 'react';
import { useCapabilities } from '../../../lib/useCapabilities';

export default function TraderDashboard() {
  const traderId = 'tr_demo';
  const [error, setError] = useState<string | null>(null);
  const { data: caps, loading, error: capsError, refresh: refreshCaps } = useCapabilities(traderId);

  async function tryConsumeLead() {
    setError(null);
    try {
      const r = await fetch('/api/leads/consume', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ traderId }) });
      if (r.status === 429) {
        const j = await r.json();
        setError(`Lead limit reached (${j.used}/${j.limit === Infinity ? '∞' : j.limit})`);
      } else {
        await refreshCaps();
      }
    } catch (e: any) {
      setError('Failed to consume lead');
    }
  }

  // capabilities loaded via hook

  async function setPlan(uiPlan: 'Starter' | 'Plus' | 'Pro') {
    setError(null);
    try {
      const backendPlan = uiPlan === 'Starter' ? 'Starter' : uiPlan === 'Plus' ? 'Pro' : 'Elite';
      const r = await fetch('/api/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ traderId, plan: backendPlan, status: 'Active' })
      });
      if (!r.ok) {
        setError('Failed to update plan');
      } else {
        await refreshCaps();
      }
    } catch (e: any) {
      setError('Failed to update plan');
    }
  }

  const limit = caps?.capabilities?.unlimitedLeads ? Infinity : (caps?.capabilities?.maxLeadsPerMonth ?? 0);
  const used = caps?.usage ?? 0;
  const canConsume = limit === Infinity || used < limit;

  return (
    <section>
      <h1>Trader Dashboard</h1>
      <p>Monitor new leads, respond with quotes, and manage your pipeline. Your available features depend on your current subscription plan.</p>
      {loading && <p>Loading...</p>}
      {(error || capsError) && <p style={{ color: '#ff9ea3' }}>{error || capsError}</p>}
      <div className="grid-2">
        <div className="card">
          <h2>Leads</h2>
          <p>Starter: 5/mo, Pro: 30/mo, Elite: unlimited.</p>
          <p>Used: {used} / {limit === Infinity ? '∞' : limit}</p>
          <div className="cta-row">
            <button className="btn" onClick={tryConsumeLead} disabled={!canConsume}>
              {canConsume ? 'Consume a Lead' : 'Limit Reached'}
            </button>
            <a className="btn-secondary" href="/pricing">Upgrade Plan</a>
          </div>
        </div>
        <div className="card">
          <h2>AI Tools</h2>
          <p>Plus: basic AI quote/reply. Pro: full access including profile assistant.</p>
          <div className="cta-row" style={{ gap: 8, flexWrap: 'wrap' }}>
            <a data-analytics-id="ai-link-quote" className={`btn${!caps?.capabilities?.quoteBuilderAI ? ' disabled' : ''}`} href="/traders/tools/quote-assistant" aria-disabled={!caps?.capabilities?.quoteBuilderAI}>Quote Assistant</a>
            <a data-analytics-id="ai-link-review" className={`btn${!caps?.capabilities?.quoteBuilderAI ? ' disabled' : ''}`} href="/traders/tools/review-responder" aria-disabled={!caps?.capabilities?.quoteBuilderAI}>Review Responder</a>
            <a data-analytics-id="ai-link-profile" className={`btn${!caps?.capabilities?.profileAI ? ' disabled' : ''}`} href="/traders/tools/profile-assistant" aria-disabled={!caps?.capabilities?.profileAI}>Profile Assistant</a>
            {!caps?.capabilities?.quoteBuilderAI && <a className="btn-secondary" href="/pricing">Unlock AI on Plus</a>}
            {caps?.capabilities?.quoteBuilderAI && !caps?.capabilities?.profileAI && <a className="btn-secondary" href="/pricing">Unlock Full on Pro</a>}
          </div>
        </div>
        <div className="card">
          <h2>Plan (Dev Switcher)</h2>
          <p>Quickly toggle plans to demo gating for <code>{traderId}</code>.</p>
          <div className="cta-row" style={{ gap: 8, flexWrap: 'wrap' }}>
            <button data-analytics-id="plan-switch-starter" className="btn" onClick={() => setPlan('Starter')}>Starter</button>
            <button data-analytics-id="plan-switch-plus" className="btn" onClick={() => setPlan('Plus')}>Plus</button>
            <button data-analytics-id="plan-switch-pro" className="btn" onClick={() => setPlan('Pro')}>Pro</button>
          </div>
          <p style={{ marginTop: 8, color: '#c3c7d1' }}>Current: {caps?.subscription?.plan || 'Starter'} ({caps?.subscription?.status || 'Unknown'})</p>
        </div>
      </div>
    </section>
  );
}

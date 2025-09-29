'use client';

import { useState } from 'react';

export default function JobQuickStart() {
  const [trade, setTrade] = useState('plumbing');
  const [description, setDescription] = useState('Fix leaking tap');
  const [address, setAddress] = useState('Manchester');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setLoading(true);
    setError(null);
    try {
      // Track job post attempt
      if (typeof window !== 'undefined' && window.plausible) {
        window.plausible('job_post_attempt', {
          props: { trade, hasDescription: Boolean(description) }
        });
      }
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trade, description, address })
      });
      const j = await res.json();
      if (!res.ok) {
        setError(j?.error || 'Failed to create job');
      } else {
        // Track successful job post
        if (typeof window !== 'undefined' && window.plausible) {
          window.plausible('job_post_success', {
            props: { trade, jobId: j.id }
          });
        }
        window.location.href = `/homeowners/jobs/${j.id}`;
      }
    } catch (e: any) {
      // Track job post error
      if (typeof window !== 'undefined' && window.plausible) {
        window.plausible('job_post_error', {
          props: { trade, error: e?.message || 'unknown' }
        });
      }
      setError('Failed to create job');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card" style={{ padding: 16 }}>
      <div style={{ display: 'grid', gap: 8 }}>
        <label>
          <div>Trade</div>
          <select value={trade} onChange={e => setTrade(e.target.value)}>
            <option value="plumbing">Plumbing</option>
            <option value="electrical">Electrical</option>
            <option value="heating">Heating</option>
            <option value="painting">Painting</option>
          </select>
        </label>
        <label>
          <div>Description</div>
          <input value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe the work" />
        </label>
        <label>
          <div>Address</div>
          <input value={address} onChange={e => setAddress(e.target.value)} placeholder="Area or postcode" />
        </label>
        {error && <div style={{ color: '#ff9ea3' }}>{error}</div>}
        <button className="btn" onClick={submit} disabled={loading}>{loading ? 'Posting…' : 'Post Job & Get Matches'}</button>
      </div>
    </div>
  );
}

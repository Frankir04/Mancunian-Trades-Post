import Link from 'next/link';

async function getShortlist(jobId: string) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/api/jobs/${jobId}/shortlist`, { cache: 'no-store' });
  if (!res.ok) return null;
  return res.json();
}

export default async function JobShortlistPage({ params }: { params: { jobId: string } }) {
  const data = await getShortlist(params.jobId);
  return (
    <section>
      <h1>Shortlist</h1>
      {!data && <p>Could not load shortlist.</p>}
      {data && (
        <div className="card">
          <p>Job: {data.jobId}</p>
          <ul>
            {data.matches.map((m: any) => (
              <li key={m.traderId}>
                <strong>{m.traderId}</strong> — score {m.score}
                <div style={{ color: '#c3c7d1' }}>Reasons: {m.reasons.join(', ')}</div>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="cta-row" style={{ marginTop: 12 }}>
        <Link className="btn" href="/homeowners/dashboard">Back to Dashboard</Link>
      </div>
    </section>
  );
}

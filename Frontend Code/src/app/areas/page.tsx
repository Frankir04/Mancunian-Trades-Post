import Link from 'next/link';

const AREAS = [
  'Manchester', 'Salford', 'Trafford', 'Stockport', 'Tameside', 'Oldham', 'Rochdale', 'Bury', 'Bolton', 'Wigan'
];

export default function Areas() {
  return (
    <section>
      <h1>Areas We Cover</h1>
      <p>We serve all of Greater Manchester. Start by choosing your area.</p>
      <div className="grid-2">
        {AREAS.map(a => (
          <div className="card" key={a}>
            <h2>{a}</h2>
            <p>Find local tradespeople in {a} for your next project.</p>
            <div className="cta-row"><Link href={`/areas/${encodeURIComponent(a.toLowerCase())}`} className="btn">Browse {a}</Link></div>
          </div>
        ))}
      </div>
    </section>
  );
}

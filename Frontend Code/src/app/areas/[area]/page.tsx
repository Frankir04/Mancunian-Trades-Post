import Link from 'next/link';

export default function AreaPage({ params }: { params: { area: string } }) {
  const areaName = decodeURIComponent(params.area);
  const title = areaName.charAt(0).toUpperCase() + areaName.slice(1);
  return (
    <section>
      <h1>Tradespeople in {title}</h1>
      <p>Discover trusted local professionals in {title}. Post a job to get matched within minutes.</p>
      <div className="card">
        <h2>Get Started</h2>
        <p>Tell us what you need, and we’ll shortlist the best pros nearby.</p>
        <div className="cta-row"><Link className="btn" href="/">Post a job</Link><Link className="btn-secondary" href="/traders">I’m a tradesperson</Link></div>
      </div>
    </section>
  );
}

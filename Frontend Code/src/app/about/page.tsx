export default function About() {
  return (
    <section>
      <h1>About Mancunian</h1>
      <p>We’re building a trusted, AI-powered marketplace where Manchester’s homeowners meet the city’s best tradespeople.</p>
      <div className="grid-2">
        <div className="card">
          <h2>Our Mission</h2>
          <p>Make home projects effortless, transparent, and safe for everyone. From a leaking tap to a full renovation, we help you find the right pro fast.</p>
        </div>
        <div className="card">
          <h2>Our Values</h2>
          <ul>
            <li>Trust and transparency</li>
            <li>Quality over quantity</li>
            <li>Local community first</li>
            <li>Privacy and security by design</li>
          </ul>
        </div>
        <div className="card">
          <h2>Safety & Reviews</h2>
          <p>We highlight verified profiles and surface the most helpful reviews. Report concerns at any time for a swift response.</p>
        </div>
        <div className="card">
          <h2>Contact</h2>
          <p>Questions or partnership ideas? Email us: <a className="btn-secondary" href="mailto:hello@mancunian.app">hello@mancunian.app</a></p>
        </div>
      </div>
    </section>
  );
}

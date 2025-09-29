'use client';

import Link from 'next/link';

export default function ElectricalServicesPage() {
  const electricalServices = [
    'Emergency Electrician Manchester',
    'Electrical Installation',
    'Rewiring Services',
    'Fuse Box Replacement',
    'LED Lighting Installation',
    'PAT Testing',
    'Electrical Safety Inspections',
    'Smart Home Integration'
  ];

  const serviceAreas = [
    'Manchester City Centre',
    'Salford',
    'Trafford', 
    'Stockport',
    'Oldham',
    'Rochdale',
    'Bury',
    'Bolton'
  ];

  return (
    <div className="services-page">
      <div className="container">
        {/* Hero Section */}
        <section className="service-hero">
          <div className="service-hero-content">
            <span className="service-icon">⚡</span>
            <h1>Professional Electrical Services in Manchester</h1>
            <p className="service-subtitle">
              Connect with certified electricians in Manchester. Part P qualified, NICEIC approved, 
              emergency callouts available, and all work guaranteed.
            </p>
            <div className="service-stats">
              <div className="stat">
                <span className="stat-number">24/7</span>
                <span className="stat-label">Emergency Service</span>
              </div>
              <div className="stat">
                <span className="stat-number">Part P</span>
                <span className="stat-label">Qualified</span>
              </div>
              <div className="stat">
                <span className="stat-number">NICEIC</span>
                <span className="stat-label">Approved</span>
              </div>
            </div>
            <div className="service-actions">
              <Link href="/homeowners" className="btn btn-primary">
                Get Free Quotes
              </Link>
              <Link href="#services" className="btn btn-secondary">
                View Services
              </Link>
            </div>
          </div>
        </section>

        {/* Services Grid */}
        <section id="services" className="service-types">
          <h2>Electrical Services We Cover</h2>
          <div className="service-grid">
            {electricalServices.map((service, index) => (
              <div key={index} className="service-type-card">
                <h3>{service}</h3>
                <p>Professional {service.toLowerCase()} with certified electricians and quality guarantee.</p>
                <Link href="/homeowners" className="service-link">
                  Get Quote →
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Coverage Areas */}
        <section className="coverage-areas">
          <h2>Areas We Serve</h2>
          <div className="areas-grid">
            {serviceAreas.map((area, index) => (
              <div key={index} className="area-card">
                <span className="area-name">{area}</span>
                <span className="area-availability">Available Now</span>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="service-cta">
          <div className="cta-content">
            <h2>Need an Electrician in Manchester?</h2>
            <p>Get connected with Part P qualified, NICEIC approved electricians. Free quotes, certified work, and safety guaranteed.</p>
            <Link href="/homeowners" className="btn btn-primary btn-glow">
              Find Electricians Now
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
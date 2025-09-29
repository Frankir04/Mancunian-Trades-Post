'use client';

import Link from 'next/link';

export default function BuildingServicesPage() {
  const buildingServices = [
    'House Extensions',
    'Loft Conversions', 
    'Kitchen Fitting',
    'Bathroom Installation',
    'Plastering & Rendering',
    'Brickwork & Masonry',
    'Structural Work',
    'Property Renovations'
  ];

  return (
    <div className="services-page">
      <div className="container">
        <section className="service-hero">
          <div className="service-hero-content">
            <span className="service-icon">🏗️</span>
            <h1>Professional Building Services in Manchester</h1>
            <p className="service-subtitle">
              Skilled builders and construction professionals for all your building projects. 
              Fully insured, quality guaranteed work across Manchester.
            </p>
            <div className="service-actions">
              <Link href="/homeowners" className="btn btn-primary">
                Get Free Quotes
              </Link>
            </div>
          </div>
        </section>

        <section className="service-types">
          <h2>Building Services We Cover</h2>
          <div className="service-grid">
            {buildingServices.map((service, index) => (
              <div key={index} className="service-type-card">
                <h3>{service}</h3>
                <p>Professional {service.toLowerCase()} with experienced builders and quality guarantee.</p>
                <Link href="/homeowners" className="service-link">
                  Get Quote →
                </Link>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
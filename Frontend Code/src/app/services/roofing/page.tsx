'use client';

import Link from 'next/link';

export default function RoofingServicesPage() {
  const roofingServices = [
    'Roof Repairs',
    'New Roof Installation',
    'Roof Maintenance',
    'Gutter Cleaning',
    'Chimney Repairs',
    'Flat Roofing',
    'Roof Inspections',
    'Emergency Roof Repairs'
  ];

  return (
    <div className="services-page">
      <div className="container">
        <section className="service-hero">
          <div className="service-hero-content">
            <span className="service-icon">🏠</span>
            <h1>Professional Roofing Services in Manchester</h1>
            <p className="service-subtitle">
              Experienced roofers for repairs, installations, and maintenance. 
              Fully insured, quality materials, and workmanship guaranteed.
            </p>
            <div className="service-actions">
              <Link href="/homeowners" className="btn btn-primary">
                Get Free Quotes
              </Link>
            </div>
          </div>
        </section>

        <section className="service-types">
          <h2>Roofing Services We Cover</h2>
          <div className="service-grid">
            {roofingServices.map((service, index) => (
              <div key={index} className="service-type-card">
                <h3>{service}</h3>
                <p>Professional {service.toLowerCase()} with experienced roofers and quality guarantee.</p>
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
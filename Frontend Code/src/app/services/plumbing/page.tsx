'use client';

import Link from 'next/link';

export default function PlumbingServicesPage() {
  const plumbingServices = [
    'Emergency Plumber Manchester',
    'Boiler Repair & Installation',
    'Leak Detection & Repair', 
    'Bathroom Installation',
    'Central Heating Systems',
    'Drain Unblocking',
    'Pipe Installation & Repair',
    'Water Heater Services'
  ];

  const emergencyAreas = [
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
            <span className="service-icon">🔧</span>
            <h1>Professional Plumbing Services in Manchester</h1>
            <p className="service-subtitle">
              Connect with verified, licensed plumbers in Manchester. Emergency callouts available 24/7, 
              transparent pricing, and quality guaranteed work.
            </p>
            <div className="service-stats">
              <div className="stat">
                <span className="stat-number">24/7</span>
                <span className="stat-label">Emergency Service</span>
              </div>
              <div className="stat">
                <span className="stat-number">500+</span>
                <span className="stat-label">Jobs Completed</span>
              </div>
              <div className="stat">
                <span className="stat-number">100%</span>
                <span className="stat-label">Insured</span>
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
          <h2>Plumbing Services We Cover</h2>
          <div className="service-grid">
            {plumbingServices.map((service, index) => (
              <div key={index} className="service-type-card">
                <h3>{service}</h3>
                <p>Professional {service.toLowerCase()} services with transparent pricing and quality guarantee.</p>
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
            {emergencyAreas.map((area, index) => (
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
            <h2>Need a Plumber in Manchester?</h2>
            <p>Get connected with verified, insured plumbers in your area. Free quotes, transparent pricing, work guaranteed.</p>
            <Link href="/homeowners" className="btn btn-primary btn-glow">
              Find Plumbers Now
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
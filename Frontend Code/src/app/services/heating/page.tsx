'use client';

import Link from 'next/link';

export default function HeatingServicesPage() {
  const heatingServices = [
    'Boiler Repair & Installation',
    'Central Heating Systems',
    'Gas Safety Inspections',
    'Radiator Installation',
    'Combi Boiler Replacement',
    'Power Flushing',
    'Thermostat Installation',
    'Emergency Heating Repair'
  ];

  return (
    <div className="services-page">
      <div className="container">
        <section className="service-hero">
          <div className="service-hero-content">
            <span className="service-icon">🔥</span>
            <h1>Professional Heating & Gas Services in Manchester</h1>
            <p className="service-subtitle">
              Gas Safe registered engineers for all your heating needs. Boiler repairs, installations, 
              and gas safety certificates in Manchester.
            </p>
            <div className="service-actions">
              <Link href="/homeowners" className="btn btn-primary">
                Get Free Quotes
              </Link>
            </div>
          </div>
        </section>

        <section className="service-types">
          <h2>Heating & Gas Services</h2>
          <div className="service-grid">
            {heatingServices.map((service, index) => (
              <div key={index} className="service-type-card">
                <h3>{service}</h3>
                <p>Professional {service.toLowerCase()} with Gas Safe registered engineers.</p>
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
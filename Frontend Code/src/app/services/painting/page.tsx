'use client';

import Link from 'next/link';

export default function PaintingServicesPage() {
  const paintingServices = [
    'Interior Painting',
    'Exterior Painting',
    'Wallpaper Hanging',
    'Decorating Services',
    'Commercial Painting',
    'Spray Painting',
    'Wall Preparation',
    'Color Consultation'
  ];

  return (
    <div className="services-page">
      <div className="container">
        <section className="service-hero">
          <div className="service-hero-content">
            <span className="service-icon">🎨</span>
            <h1>Professional Painting & Decorating in Manchester</h1>
            <p className="service-subtitle">
              Expert painters and decorators for interior and exterior projects. 
              Quality finishes, competitive prices, and reliable service.
            </p>
            <div className="service-actions">
              <Link href="/homeowners" className="btn btn-primary">
                Get Free Quotes
              </Link>
            </div>
          </div>
        </section>

        <section className="service-types">
          <h2>Painting & Decorating Services</h2>
          <div className="service-grid">
            {paintingServices.map((service, index) => (
              <div key={index} className="service-type-card">
                <h3>{service}</h3>
                <p>Professional {service.toLowerCase()} with skilled decorators and quality guarantee.</p>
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
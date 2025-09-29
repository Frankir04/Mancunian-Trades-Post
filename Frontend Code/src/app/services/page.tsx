import Link from 'next/link';

export default function ServicesDirectory() {
  const services = [
    {
      title: 'Plumbing',
      slug: 'plumbing',
      description: 'Professional plumbing services for repairs, installations, and maintenance',
      icon: '🔧',
      popular: true
    },
    {
      title: 'Electrical',
      slug: 'electrical', 
      description: 'Certified electricians for wiring, installations, and electrical repairs',
      icon: '⚡',
      popular: true
    },
    {
      title: 'Roofing',
      slug: 'roofing',
      description: 'Expert roofing services including repairs, maintenance, and replacements',
      icon: '🏠',
      popular: true
    },
    {
      title: 'Heating',
      slug: 'heating',
      description: 'Heating system installation, maintenance, and emergency repairs',
      icon: '🔥',
      popular: false
    },
    {
      title: 'Painting & Decorating',
      slug: 'painting',
      description: 'Professional interior and exterior painting and decorating services',
      icon: '🎨',
      popular: false
    },
    {
      title: 'Building & Construction',
      slug: 'building',
      description: 'General building work, extensions, and construction projects',
      icon: '🏗️',
      popular: false
    }
  ];

  const popularServices = services.filter(service => service.popular);
  const otherServices = services.filter(service => !service.popular);

  return (
    <>
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <h1>Professional Trade Services in Manchester</h1>
            <p>
              Find trusted, verified tradespeople for all your home improvement needs. 
              From emergency repairs to major renovations, connect with Manchester's best professionals.
            </p>
            
            <div className="hero-benefits">
              <div className="benefit">✓ Verified professionals only</div>
              <div className="benefit">✓ Instant quotes and booking</div>
              <div className="benefit">✓ Secure payments and insurance</div>
            </div>

            <div className="cta-row">
              <Link href="/homeowners" className="btn btn-primary btn-glow">
                Get Your Quote Today
              </Link>
              <Link href="/traders" className="btn-secondary">
                Join as a Trader
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <h2>Popular Services</h2>
          <div className="grid-3">
            {popularServices.map((service) => (
              <Link key={service.slug} href={`/services/${service.slug}`} className="service-card card hover-lift">
                <div className="service-icon">{service.icon}</div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <div className="service-meta">
                  <span className="popular-badge">Popular</span>
                  <span className="arrow">→</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <h2>All Services</h2>
          <div className="grid-3">
            {otherServices.map((service) => (
              <Link key={service.slug} href={`/services/${service.slug}`} className="service-card card hover-lift">
                <div className="service-icon">{service.icon}</div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <div className="service-meta">
                  <span className="arrow">→</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-accent">
        <div className="container">
          <div className="text-center">
            <h2>Need Help Choosing?</h2>
            <p>Not sure which service you need? Our team can help match you with the right professional for your project.</p>
            <div className="cta-row">
              <Link href="/contact" className="btn">
                Get Expert Advice
              </Link>
              <Link href="/quote-assistant" className="btn-secondary">
                Try Our AI Quote Assistant
              </Link>
            </div>
          </div>
        </div>
      </section>

      <style jsx>{`
        .service-card {
          text-decoration: none;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          border: 2px solid transparent;
        }

        .service-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
          border-color: var(--primary-color);
        }

        .service-icon {
          font-size: 2.5rem;
          margin-bottom: 1rem;
          text-align: center;
        }

        .service-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 1rem;
          padding-top: 1rem;
          border-top: 1px solid var(--border-color);
        }

        .popular-badge {
          background: var(--primary-color);
          color: white;
          padding: 0.25rem 0.5rem;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .arrow {
          font-weight: bold;
          color: var(--primary-color);
          font-size: 1.2rem;
        }

        .hover-lift {
          transition: transform 0.2s ease;
        }

        .hover-lift:hover {
          transform: translateY(-2px);
        }
      `}</style>
    </>
  );
}
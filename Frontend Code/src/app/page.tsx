import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import Link from 'next/link';
import { Metadata } from 'next';

// Optimized lazy loading with better loading states
const JobQuickStart = dynamic(() => import('./components/JobQuickStart'), { 
  ssr: false,
  loading: () => (
    <div className="loading-placeholder" role="status" aria-label="Loading job form">
      <div className="skeleton-box" style={{height: '200px', borderRadius: 'var(--radius)'}}></div>
    </div>
  )
});

const TestimonialsSection = dynamic(() => import('./components/TestimonialsSection'), {
  ssr: true,
  loading: () => (
    <div className="loading-placeholder" role="status" aria-label="Loading testimonials">
      <div className="skeleton-grid">
        {[...Array(2)].map((_, i) => (
          <div key={i} className="skeleton-box" style={{height: '120px', borderRadius: 'var(--radius)'}}></div>
        ))}
      </div>
    </div>
  )
});

export const metadata: Metadata = {
  title: 'Find Trusted Local Tradesmen in Manchester | Mancunian Trades Post',
  description: 'Connect with verified local tradespeople in Manchester. AI-powered matching, transparent quotes, and guaranteed quality work. Plumbers, electricians, builders and more.',
  keywords: ['Manchester tradesmen', 'local traders Manchester', 'verified tradespeople', 'AI matching', 'Manchester builders', 'Manchester plumbers', 'Manchester electricians', 'home repairs Manchester', 'trusted contractors'],
  openGraph: {
    title: 'Find Trusted Local Tradesmen in Manchester',
    description: 'Connect with verified local tradespeople in Manchester. Get transparent quotes and quality guaranteed work.',
  }
};

export default function Home() {
  const popularServices = [
    { name: 'Plumbing', icon: '🔧', href: '/services/plumbing', keywords: 'emergency plumber Manchester' },
    { name: 'Electrical', icon: '⚡', href: '/services/electrical', keywords: 'electrician Manchester' },
    { name: 'Heating & Gas', icon: '🔥', href: '/services/heating', keywords: 'boiler repair Manchester' },
    { name: 'Building', icon: '🏗️', href: '/services/building', keywords: 'builders Manchester' },
    { name: 'Painting', icon: '🎨', href: '/services/painting', keywords: 'painters decorators Manchester' },
    { name: 'Roofing', icon: '🏠', href: '/services/roofing', keywords: 'roofers Manchester' },
  ];

  return (
    <>
      <section className="hero" role="banner">
        <div className="container">
          <div className="hero-content">
            <h1 className="animate-fade-in-up">Find Trusted Local Tradesmen in Manchester</h1>
            <p className="hero-subtitle animate-fade-in-up animation-delay-200">
              Connect with <strong>verified, insured tradespeople</strong> in your area. Our AI-powered platform 
              matches you with the right professionals, delivers transparent quotes, and ensures quality work every time.
            </p>
            
            <div className="hero-benefits animate-fade-in-up animation-delay-300">
              <div className="benefit hover-lift">
                <span className="benefit-icon">✓</span>
                <span>All traders verified & insured</span>
              </div>
              <div className="benefit hover-lift">
                <span className="benefit-icon">🚀</span>
                <span>Average response: 2.3 hours</span>
              </div>
              <div className="benefit hover-lift">
                <span className="benefit-icon">🛡️</span>
                <span>£10M insurance guarantee</span>
              </div>
            </div>

            {/* Launch Benefits */}
            <div className="launch-benefits-banner">
              <div className="launch-stats">
                <div className="benefit-item">
                  <span className="benefit-icon">🚀</span>
                  <span className="benefit-text">New Platform Launch</span>
                </div>
                <div className="benefit-item">
                  <span className="benefit-icon">⭐</span>
                  <span className="benefit-text">Early Access Benefits</span>
                </div>
                <div className="benefit-item">
                  <span className="benefit-icon">🎯</span>
                  <span className="benefit-text">Quality Focused</span>
                </div>
                <div className="benefit-item">
                  <span className="benefit-icon">🛡️</span>
                  <span className="benefit-text">Secure & Trusted</span>
                </div>
              </div>
            </div>

            <div className="cta-row animate-fade-in-up animation-delay-500">
              <Link 
                className="btn btn-primary btn-glow hover-lift" 
                href="#start" 
                data-analytics-id="hero_start_job"
                aria-label="Start your job posting"
              >
                Get Free Quotes
              </Link>
              <Link 
                className="btn btn-secondary hover-lift" 
                href="/traders" 
                data-analytics-id="hero_for_traders"
                aria-label="Information for tradespeople"
              >
                Join as Trader
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="how" className="how-it-works scroll-reveal" aria-labelledby="how-heading">
        <div className="container">
          <h2 id="how-heading" className="animate-fade-in-up">How It Works</h2>
          <p className="section-subtitle animate-fade-in-up animation-delay-100">Get connected with trusted local tradespeople in 3 simple steps</p>
          <div className="steps">
            <div className="step animate-scale-in animation-delay-200 hover-lift interactive">
              <div className="step-icon">📝</div>
              <h3>1. Describe Your Job</h3>
              <p>Tell us what you need done, your budget, and timeline. Add photos for better accuracy.</p>
            </div>
            <div className="step animate-scale-in animation-delay-300 hover-lift interactive">
              <div className="step-icon">🤖</div>
              <h3>2. AI Matches You</h3>
              <p>Our smart system finds verified tradespeople who match your requirements and location.</p>
            </div>
            <div className="step animate-scale-in animation-delay-400 hover-lift interactive">
              <div className="step-icon">💰</div>
              <h3>3. Compare & Book</h3>
              <p>Review detailed quotes, check ratings, and book the right professional for your job.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="services" aria-labelledby="services-heading">
        <div className="container">
          <h2 id="services-heading">Popular Trades in Manchester</h2>
          <p className="section-subtitle">Find skilled professionals for all your home improvement needs</p>
          <div className="services-grid">
            {popularServices.map((service, index) => (
              <Link 
                key={service.name}
                href={service.href} 
                className="service-card"
                data-analytics-id={`service_${service.name.toLowerCase()}`}
                aria-label={`Find ${service.name} services in Manchester`}
              >
                <span className="service-icon" aria-hidden="true">{service.icon}</span>
                <h3>{service.name}</h3>
                <p className="service-keywords" aria-hidden="true">{service.keywords}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Empowerment Section */}
      <section className="customer-empowerment" aria-labelledby="empowerment-heading">
        <div className="container">
          <h2 id="empowerment-heading">Built for Your Success</h2>
          <p className="section-subtitle">Advanced tools and transparency that put you in control</p>
          
          <div className="empowerment-grid">
            <div className="empowerment-card">
              <div className="card-icon">💰</div>
              <h3>Transparent Pricing</h3>
              <p>No hidden fees. See exactly what you'll pay upfront with detailed breakdowns.</p>
            </div>
            <div className="empowerment-card">
              <div className="card-icon">⚡</div>
              <h3>Instant Quotes</h3>
              <p>Get accurate estimates in seconds with our AI-powered quote system.</p>
            </div>
            <div className="empowerment-card">
              <div className="card-icon">🛡️</div>
              <h3>Protected Payments</h3>
              <p>Secure payment processing with guarantees and dispute resolution.</p>
            </div>
          </div>
        </div>
      </section>

      <Suspense fallback={
        <section className="testimonials">
          <div className="container">
            <h2>Loved by homeowners and traders</h2>
            <div className="loading-placeholder">
              <div className="skeleton-grid">
                {[...Array(2)].map((_, i) => (
                  <div key={i} className="skeleton-box" style={{height: '120px', borderRadius: 'var(--radius)'}}></div>
                ))}
              </div>
            </div>
          </div>
        </section>
      }>
        <TestimonialsSection />
      </Suspense>

      <section id="start" className="cta-section" aria-labelledby="cta-heading">
        <div className="container">
          <div className="cta-content">
            <h2 id="cta-heading">Ready to Start Your Project?</h2>
            <p>Post your job details and receive competitive quotes from verified local tradespeople within 24 hours.</p>
            
            <div className="cta-benefits">
              <div className="benefit">
                <strong>New</strong>
                <span>Platform Launch</span>
              </div>
              <div className="benefit">
                <strong>Fast</strong>
                <span>Quote Matching</span>
              </div>
              <div className="benefit">
                <strong>Quality</strong>
                <span>Verified Traders</span>
              </div>
            </div>

            <div className="cta-actions">
              <Link href="/homeowners" className="btn-primary large">
                Post a Job
              </Link>
              <Link href="/traders" className="btn-secondary large">
                Join as Trader
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
// Clean traders page - no fake content, only real value propositions

export default function TradersLanding() {
  return (
    <>
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <h1>Grow Your Trade Business in Manchester</h1>
            <p>
              <strong>New platform launching in Manchester.</strong> Be among the first verified tradespeople to access quality leads through 
              our AI-powered job matching. Quality leads, secure payments, zero time-wasters.
            </p>
            
            <div className="hero-benefits">
              <div className="benefit">✓ Pre-qualified leads only</div>
              <div className="benefit">✓ Instant secure payments</div>
              <div className="benefit">✓ No commission fees</div>
            </div>
            
            <div className="cta-row">
              <a className="btn btn-primary btn-glow" href="/trader/signup">
                Start Earning Today - FREE
              </a>
              <a className="btn-secondary" href="/pricing">See Pricing Plans</a>
            </div>
            
            <div className="trust-indicators">
              <div className="trust-item">
                <span className="trust-icon">🛡️</span>
                <span>Verified Platform</span>
              </div>
              <div className="trust-item">
                <span className="trust-icon">⚡</span>
                <span>Instant Setup</span>
              </div>
              <div className="trust-item">
                <span className="trust-icon">💰</span>
                <span>No Hidden Fees</span>
              </div>
            </div>
          </div>
        </div>
      </section>



      <section>
        <div className="container">
          <h2>How it works for traders</h2>
          <div className="steps grid-3">
            <div className="step">
              <div className="step-num">1</div>
              <h3>Set up your profile</h3>
              <p>Complete your profile with skills, coverage area, and portfolio. Get verified for trust badges.</p>
            </div>
            <div className="step">
              <div className="step-num">2</div>
              <h3>Receive matched leads</h3>
              <p>Our AI sends you jobs that match your expertise and location. No more sifting through irrelevant listings.</p>
            </div>
            <div className="step">
              <div className="step-num">3</div>
              <h3>Quote and win work</h3>
              <p>Use our Quote Builder to create professional estimates quickly. Track leads and follow up automatically.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="trader-success">
        <div className="container">
          <h2>Built by Traders, for Traders</h2>
          <div className="success-grid">
            <div className="success-card">
              <div className="success-icon">🎯</div>
              <h3>No More Time Wasters</h3>
              <p>AI pre-qualifies all leads. Every inquiry comes with budget, timeline, and verified contact details.</p>
            </div>
            <div className="success-card">
              <div className="success-icon">⚡</div>
              <h3>Instant Payments</h3>
              <p>Get paid immediately when jobs complete. No more chasing invoices or waiting 30+ days.</p>
            </div>
            <div className="success-card">
              <div className="success-icon">🛡️</div>
              <h3>Protected Earnings</h3>
              <p>All jobs covered by our guarantee. Dispute resolution and payment protection included.</p>
            </div>
            <div className="success-card">
              <div className="success-icon">📈</div>
              <h3>Grow Your Business</h3>
              <p>Real reviews from verified customers appear here once you complete your first jobs.</p>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <h2>AI-Powered Tools to Grow Your Business</h2>
          <div className="grid-2">
            <div className="card">
              <div className="tool-icon">🤖</div>
              <h3>AI Quote Builder</h3>
              <p>Create detailed, professional quotes in seconds. Smart templates adapt to your trade and the specific job requirements.</p>
              <ul>
                <li>Material cost calculations</li>
                <li>Labour time estimates</li>
                <li>Professional formatting</li>
                <li>Customizable templates</li>
              </ul>
            </div>
            <div className="card">
              <div className="tool-icon">📊</div>
              <h3>Smart CRM & Analytics</h3>
              <p>Track your leads, manage your pipeline, and get insights to win more work at better rates.</p>
              <ul>
                <li>Lead pipeline management</li>
                <li>Auto follow-up reminders</li>
                <li>Win rate analytics</li>
                <li>Performance benchmarks</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="pricing-preview">
            <h2>Simple, Transparent Pricing</h2>
            <div className="pricing-cards">
              <div className="pricing-card">
                <h3>Starter</h3>
                <div className="price">Free</div>
                <p>Perfect for getting started</p>
                <ul>
                  <li>5 leads per month</li>
                  <li>Basic profile</li>
                  <li>Manual quoting</li>
                </ul>
                <a href="/auth/register" className="btn-secondary">Start Free</a>
              </div>
              <div className="pricing-card highlight">
                <div className="popular-badge">Most Popular</div>
                <h3>Plus</h3>
                <div className="price">£39<span>/mo</span></div>
                <p>For growing businesses</p>
                <ul>
                  <li>30 leads per month</li>
                  <li>AI Quote Builder</li>
                  <li>Priority placement</li>
                  <li>CRM pipeline</li>
                </ul>
                <a href="/subscribe" className="btn">Choose Plus</a>
              </div>
              <div className="pricing-card">
                <h3>Pro</h3>
                <div className="price">£99<span>/mo</span></div>
                <p>Full AI suite</p>
                <ul>
                  <li>Unlimited leads</li>
                  <li>Full AI assistant</li>
                  <li>Advanced analytics</li>
                  <li>Top placement</li>
                </ul>
                <a href="/subscribe" className="btn-secondary">Choose Pro</a>
              </div>
            </div>
            <p className="pricing-note">
              <a href="/pricing">View detailed comparison →</a>
            </p>
          </div>
        </div>
      </section>

      <section className="final-cta">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Earn More?</h2>
            <p>Join Manchester's fastest-growing trades platform. Start getting quality leads today.</p>
            <div className="cta-buttons">
              <a href="/auth/register" className="btn btn-primary">Start Free Account</a>
              <a href="/pricing" className="btn-secondary">View Pricing</a>
            </div>
            <p className="cta-note">✓ No setup fees ✓ Cancel anytime ✓ 30-day money-back guarantee</p>
          </div>
        </div>
      </section>
    </>
  );
}

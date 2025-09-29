'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

function SuccessContent() {
  const searchParams = useSearchParams();
  const [isConfirmed, setIsConfirmed] = useState(false);

  useEffect(() => {
    // Simulate confirmation check
    const timer = setTimeout(() => {
      setIsConfirmed(true);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  if (!isConfirmed) {
    return (
      <div className="success-container">
        <div className="container">
          <div className="success-loading">
            <div className="loading-spinner"></div>
            <h2>Confirming your subscription...</h2>
            <p>Please wait while we set up your account</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="success-container">
      <div className="container">
        <div className="success-content">
          <div className="success-header">
            <div className="success-icon">🎉</div>
            <h1>Welcome to Mancunian Trades Post!</h1>
            <p>Your subscription has been activated successfully</p>
          </div>

          <div className="success-details">
            <div className="success-card">
              <div className="card-icon">📧</div>
              <div className="card-content">
                <h3>Check Your Email</h3>
                <p>We&apos;ve sent you a confirmation email with your subscription details and receipt.</p>
              </div>
            </div>

            <div className="success-card">
              <div className="card-icon">🚀</div>
              <div className="card-content">
                <h3>Your Account is Active</h3>
                <p>All your subscription features are now available in your dashboard.</p>
              </div>
            </div>

            <div className="success-card">
              <div className="card-icon">💡</div>
              <div className="card-content">
                <h3>Getting Started</h3>
                <p>Complete your profile to start receiving high-quality job leads.</p>
              </div>
            </div>
          </div>

          <div className="next-steps">
            <h2>What&apos;s Next?</h2>
            <div className="steps-grid">
              <div className="step-item">
                <div className="step-number">1</div>
                <div className="step-content">
                  <h3>Complete Your Profile</h3>
                  <p>Add your skills, experience, and portfolio to attract better clients.</p>
                  <Link href="/traders/profile" className="step-link">
                    Complete Profile →
                  </Link>
                </div>
              </div>

              <div className="step-item">
                <div className="step-number">2</div>
                <div className="step-content">
                  <h3>Verify Your Business</h3>
                  <p>Upload your insurance and certifications to build trust with clients.</p>
                  <Link href="/traders/verification" className="step-link">
                    Get Verified →
                  </Link>
                </div>
              </div>

              <div className="step-item">
                <div className="step-number">3</div>
                <div className="step-content">
                  <h3>Explore AI Tools</h3>
                  <p>Try our AI Quote Builder and Profile Assistant to save time and win more jobs.</p>
                  <Link href="/traders/tools" className="step-link">
                    Try AI Tools →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="success-actions">
            <Link href="/traders/dashboard" className="btn">
              Go to Dashboard
            </Link>
            <Link href="/traders/onboarding" className="btn-secondary">
              Complete Setup
            </Link>
          </div>

          <div className="support-section">
            <div className="support-card">
              <h3>Need Help Getting Started?</h3>
              <p>
                Our team is here to help you make the most of your subscription. 
                Book a free onboarding call or browse our help center.
              </p>
              <div className="support-actions">
                <Link href="/support" className="support-link">
                  📞 Book Onboarding Call
                </Link>
                <Link href="/help" className="support-link">
                  📚 Browse Help Center
                </Link>
                <Link href="mailto:info@mancuniantradespost.co.uk" className="support-link">
                  ✉️ Email Support
                </Link>
              </div>
            </div>
          </div>

          <div className="guarantee-reminder">
            <div className="guarantee-badge">
              <span className="guarantee-icon">💯</span>
              <div className="guarantee-text">
                <strong>30-Day Money-Back Guarantee</strong>
                <p>Not satisfied? Cancel anytime within 30 days for a full refund.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={
      <div className="success-container">
        <div className="container">
          <div className="loading-state">
            <h1>Loading...</h1>
            <p>Loading success page...</p>
          </div>
        </div>
      </div>
    }>
      <SuccessContent />
    </Suspense>
  );
}
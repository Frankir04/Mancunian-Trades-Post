'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

type PlanDetails = {
  id: string;
  name: string;
  price: number;
  period: string;
  features: string[];
};

function CheckoutContent() {
  const searchParams = useSearchParams();
  // Defensive: useSearchParams can transiently be null in strict mode / during SSR types
  const planId = searchParams ? searchParams.get('plan') : null;
  const cycle = (searchParams ? searchParams.get('cycle') : 'monthly') as 'monthly' | 'annual';

  const [plan, setPlan] = useState<PlanDetails | null>(null);
  const [formData, setFormData] = useState({
    email: '',
    fullName: '',
    company: '',
    address: '',
    city: '',
    postcode: '',
    country: 'United Kingdom',
    vatNumber: '',
    cardName: '',
    acceptTerms: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Define plan details
    const plans = {
      plus: {
        id: 'plus',
        name: 'Plus',
        price: cycle === 'annual' ? 390 : 39,
        period: cycle === 'annual' ? 'per year' : 'per month',
        features: [
          'Priority search placement',
          '30 incoming job leads/month',
          'Quote Builder with templates',
          'CRM-lite pipeline + reminders',
          'Basic AI tools',
        ],
      },
      pro: {
        id: 'pro',
        name: 'Pro',
        price: cycle === 'annual' ? 990 : 99,
        period: cycle === 'annual' ? 'per year' : 'per month',
        features: [
          'Everything in Plus',
          'Unlimited job leads',
          'Full AI Assistant suite',
          'Advanced analytics',
          'Dedicated support',
        ],
      },
    };

    if (planId && plans[planId as keyof typeof plans]) {
      setPlan(plans[planId as keyof typeof plans]);
    }
  }, [planId, cycle]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const calculateTotal = () => {
    if (!plan) return { subtotal: 0, vat: 0, total: 0 };
    
    const subtotal = plan.price;
    const vat = Math.round(subtotal * 0.2 * 100) / 100; // 20% VAT
    const total = subtotal + vat;
    
    return { subtotal, vat, total };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.acceptTerms) {
      setError('Please accept the terms and conditions');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Simulate payment processing
      const response = await fetch('/api/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: plan?.id,
          cycle,
          billingDetails: formData,
        }),
      });

      const data = await response.json();
      
      if (data.ok) {
        // Redirect to success page
        window.location.href = '/subscribe/success';
      } else {
        setError(data.error || 'Payment failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!plan) {
    return (
      <div className="checkout-container">
        <div className="container">
          <div className="error-state">
            <h1>Plan not found</h1>
            <p>The subscription plan you selected could not be found.</p>
            <Link href="/subscribe" className="btn">
              View Plans
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { subtotal, vat, total } = calculateTotal();

  return (
    <div className="checkout-container">
      <div className="container">
        <div className="checkout-wrapper">
          {/* Order Summary */}
          <div className="order-summary">
            <div className="summary-header">
              <h2>Order Summary</h2>
            </div>
            
            <div className="summary-content">
              <div className="plan-summary">
                <div className="plan-info">
                  <h3>{plan.name} Plan</h3>
                  <p>{plan.period}</p>
                </div>
                <div className="plan-price">£{subtotal}</div>
              </div>

              <div className="plan-features">
                <h4>Included features:</h4>
                <ul>
                  {plan.features.map((feature, index) => (
                    <li key={index}>
                      <span className="feature-check">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="price-breakdown">
                <div className="price-row">
                  <span>Subtotal</span>
                  <span>£{subtotal}</span>
                </div>
                <div className="price-row">
                  <span>VAT (20%)</span>
                  <span>£{vat}</span>
                </div>
                <div className="price-row total">
                  <span>Total</span>
                  <span>£{total}</span>
                </div>
              </div>

              <div className="billing-cycle">
                <p>
                  <strong>Billing:</strong> You&apos;ll be charged £{total} {cycle === 'annual' ? 'annually' : 'monthly'}
                </p>
                {cycle === 'annual' && (
                  <p className="savings-note">
                    💰 You&apos;re saving £{cycle === 'annual' ? (plan.id === 'plus' ? '78' : '198') : '0'} with annual billing!
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Checkout Form */}
          <div className="checkout-form-container">
            <div className="form-header">
              <h1>Complete Your Purchase</h1>
              <p>Join thousands of traders growing their business</p>
            </div>

            <form onSubmit={handleSubmit} className="checkout-form">
              <div className="form-section">
                <h3>Account Information</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>
                      <div>Full Name *</div>
                    </label>
                    <input
                      type="text"
                      value={formData.fullName}
                      onChange={(e) => handleInputChange('fullName', e.target.value)}
                      required
                      placeholder="Enter your full name"
                    />
                  </div>
                  <div className="form-group">
                    <label>
                      <div>Email *</div>
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      required
                      placeholder="your@email.com"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>
                    <div>Company Name</div>
                  </label>
                  <input
                    type="text"
                    value={formData.company}
                    onChange={(e) => handleInputChange('company', e.target.value)}
                    placeholder="Your business name (optional)"
                  />
                </div>
              </div>

              <div className="form-section">
                <h3>Billing Address</h3>
                <div className="form-group">
                  <label>
                    <div>Address *</div>
                  </label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    required
                    placeholder="Street address"
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>
                      <div>City *</div>
                    </label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => handleInputChange('city', e.target.value)}
                      required
                      placeholder="City"
                    />
                  </div>
                  <div className="form-group">
                    <label>
                      <div>Postcode *</div>
                    </label>
                    <input
                      type="text"
                      value={formData.postcode}
                      onChange={(e) => handleInputChange('postcode', e.target.value)}
                      required
                      placeholder="M1 1AA"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>
                    <div>VAT Number</div>
                  </label>
                  <input
                    type="text"
                    value={formData.vatNumber}
                    onChange={(e) => handleInputChange('vatNumber', e.target.value)}
                    placeholder="GB123456789 (optional)"
                  />
                </div>
              </div>

              <div className="form-section">
                <h3>Payment Method</h3>
                <div className="payment-info">
                  <div className="payment-note">
                    <div className="secure-badge">
                      <span className="lock-icon">🔒</span>
                      <span>Secure payment powered by Stripe</span>
                    </div>
                    <p>Your payment information is encrypted and secure. We accept all major credit and debit cards.</p>
                  </div>
                </div>
              </div>

              <div className="form-section">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.acceptTerms}
                    onChange={(e) => handleInputChange('acceptTerms', e.target.checked)}
                    required
                  />
                  <span className="checkmark"></span>
                  I agree to the{' '}
                  <Link href="/terms" className="checkout-link">Terms of Service</Link>
                  {' '}and{' '}
                  <Link href="/privacy" className="checkout-link">Privacy Policy</Link>
                </label>
              </div>

              {error && (
                <div className="error-message">
                  {error}
                </div>
              )}

              <div className="checkout-actions">
                <Link href="/subscribe" className="btn-secondary">
                  ← Back to Plans
                </Link>
                <button 
                  type="submit" 
                  className="btn checkout-submit"
                  disabled={isLoading}
                >
                  {isLoading ? 'Processing...' : `Pay £${total}`}
                </button>
              </div>
            </form>

            <div className="trust-badges">
              <div className="trust-item">
                <span className="trust-icon">🔒</span>
                <span>SSL Encrypted</span>
              </div>
              <div className="trust-item">
                <span className="trust-icon">💯</span>
                <span>30-Day Guarantee</span>
              </div>
              <div className="trust-item">
                <span className="trust-icon">⚡</span>
                <span>Instant Access</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="checkout-container">
        <div className="container">
          <div className="loading-state">
            <h1>Loading...</h1>
            <p>Setting up your checkout...</p>
          </div>
        </div>
      </div>
    }>
      <CheckoutContent />
    </Suspense>
  );
}
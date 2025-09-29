'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    role: 'homeowner' as 'homeowner' | 'trader',
    postcode: '',
    phone: '',
    acceptTerms: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState(1);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (!formData.acceptTerms) {
      setError('Please accept the terms and conditions');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      
      if (data.ok) {
        // Redirect to onboarding or dashboard
        window.location.href = formData.role === 'trader' 
          ? '/traders/onboarding' 
          : '/homeowners/dashboard';
      } else {
        setError(data.error || 'Registration failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const nextStep = () => {
    if (step === 1 && (!formData.email || !formData.password || !formData.confirmPassword)) {
      setError('Please fill in all required fields');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setError('');
    setStep(2);
  };

  return (
    <div className="auth-container" data-testid="register-page">
      <div className="container">
        <div className="auth-wrapper">
          <div className="auth-card">
            <div className="auth-header" role="banner">
              <h1>Join Mancunian Trades Post</h1>
              <p>Create your account and get started in seconds</p>
            </div>

            <div className="auth-progress" role="progressbar" aria-valuenow={step} aria-valuemin={1} aria-valuemax={2}>
              <div className={`progress-step ${step >= 1 ? 'active' : ''}`} aria-current={step === 1}>1</div>
              <div className={`progress-line ${step >= 2 ? 'active' : ''}`}></div>
              <div className={`progress-step ${step >= 2 ? 'active' : ''}`} aria-current={step === 2}>2</div>
            </div>

            <form onSubmit={handleSubmit} className="auth-form" data-testid="register-form">
              {step === 1 && (
                <>
                  <div className="form-group">
                    <label htmlFor="role">
                      <div>I am a</div>
                    </label>
                    <div className="role-selector" role="radiogroup" aria-label="Account type">
                      <button
                        type="button"
                        className={`role-option ${formData.role === 'homeowner' ? 'active' : ''}`}
                        onClick={() => handleInputChange('role', 'homeowner')}
                        data-testid="homeowner-role"
                        aria-pressed={formData.role === 'homeowner'}
                      >
                        <div className="role-icon" role="img" aria-label="Homeowner icon">🏠</div>
                        <div className="role-text">
                          <strong>Homeowner</strong>
                          <span>Looking for trusted trades</span>
                        </div>
                      </button>
                      <button
                        type="button"
                        className={`role-option ${formData.role === 'trader' ? 'active' : ''}`}
                        onClick={() => handleInputChange('role', 'trader')}
                        data-testid="trader-role"
                        aria-pressed={formData.role === 'trader'}
                      >
                        <div className="role-icon" role="img" aria-label="Trader icon">🔨</div>
                        <div className="role-text">
                          <strong>Trader</strong>
                          <span>Skilled professional</span>
                        </div>
                      </button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="email">
                      <div>Email address *</div>
                    </label>
                    <input
                      type="email"
                      id="email"
                      data-testid="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      required
                      placeholder="Enter your email"
                      aria-required="true"
                      aria-describedby={error ? "register-error" : undefined}
                      autoComplete="email"
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="password">
                        <div>Password *</div>
                      </label>
                      <input
                        type="password"
                        id="password"
                        data-testid="password"
                        value={formData.password}
                        onChange={(e) => handleInputChange('password', e.target.value)}
                        required
                        placeholder="Create password"
                        minLength={8}
                        aria-required="true"
                        aria-describedby={error ? "register-error" : undefined}
                        autoComplete="new-password"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="confirmPassword">
                        <div>Confirm Password *</div>
                      </label>
                      <input
                        type="password"
                        id="confirmPassword"
                        data-testid="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                        required
                        placeholder="Confirm password"
                        aria-required="true"
                        aria-describedby={error ? "register-error" : undefined}
                        autoComplete="new-password"
                      />
                    </div>
                  </div>

                  {error && (
                    <div 
                      className="error-message" 
                      id="register-error" 
                      data-testid="register-error" 
                      role="alert"
                    >
                      {error}
                    </div>
                  )}

                  <div className="auth-actions">
                    <button 
                      type="button" 
                      className="btn" 
                      onClick={nextStep}
                      data-testid="continue-button"
                    >
                      Continue
                    </button>
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <div className="form-group">
                    <label htmlFor="fullName">
                      <div>Full Name *</div>
                    </label>
                    <input
                      type="text"
                      id="fullName"
                      data-testid="name"
                      value={formData.fullName}
                      onChange={(e) => handleInputChange('fullName', e.target.value)}
                      required
                      placeholder="Enter your full name"
                      aria-required="true"
                      aria-describedby={error ? "register-error" : undefined}
                      autoComplete="name"
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="postcode">
                        <div>Postcode *</div>
                      </label>
                      <input
                        type="text"
                        id="postcode"
                        data-testid="postcode"
                        value={formData.postcode}
                        onChange={(e) => handleInputChange('postcode', e.target.value)}
                        required
                        placeholder="M1 1AA"
                        pattern="[A-Za-z]{1,2}[0-9Rr][0-9A-Za-z]? [0-9][ABD-HJLNP-UW-Zabd-hjlnp-uw-z]{2}"
                        aria-required="true"
                        aria-describedby={error ? "register-error" : undefined}
                        autoComplete="postal-code"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="phone">
                        <div>Phone Number</div>
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        data-testid="phone"
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        placeholder="07123 456789"
                        aria-describedby={error ? "register-error" : undefined}
                        autoComplete="tel"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        id="acceptTerms"
                        data-testid="terms"
                        checked={formData.acceptTerms}
                        onChange={(e) => handleInputChange('acceptTerms', e.target.checked)}
                        required
                        aria-required="true"
                        aria-describedby={error ? "register-error" : undefined}
                      />
                      <span className="checkmark"></span>
                      I accept the{' '}
                      <Link href="/terms" className="auth-link" data-testid="terms-link">Terms & Conditions</Link>
                      {' '}and{' '}
                      <Link href="/privacy" className="auth-link" data-testid="privacy-link">Privacy Policy</Link>
                    </label>
                  </div>

                  {error && (
                    <div 
                      className="error-message" 
                      id="register-error" 
                      data-testid="register-error" 
                      role="alert"
                    >
                      {error}
                    </div>
                  )}

                  <div className="auth-actions">
                    <button 
                      type="button" 
                      className="btn-secondary"
                      onClick={() => setStep(1)}
                      data-testid="back-button"
                    >
                      Back
                    </button>
                    <button 
                      type="submit" 
                      className="btn auth-submit"
                      data-testid="register-button"
                      disabled={isLoading}
                      aria-busy={isLoading}
                    >
                      {isLoading ? 'Creating Account...' : 'Create Account'}
                    </button>
                  </div>
                </>
              )}
            </form>

            <div className="auth-footer">
              <p>
                Already have an account?{' '}
                <Link 
                  href="/auth/login" 
                  className="auth-link-primary"
                  data-testid="login-link"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>

          <div className="auth-benefits" role="complementary" aria-label="Benefits">
            <div className="benefit-card">
              <div className="benefit-icon" role="img" aria-label="Targeting icon">🎯</div>
              <h3>Perfect Matches</h3>
              <p>Our AI finds the right professional for your specific needs.</p>
            </div>
            <div className="benefit-card">
              <div className="benefit-icon" role="img" aria-label="Money icon">💰</div>
              <h3>Transparent Pricing</h3>
              <p>Get clear, itemized quotes with no hidden surprises.</p>
            </div>
            <div className="benefit-card">
              <div className="benefit-icon" role="img" aria-label="Star icon">⭐</div>
              <h3>Quality Assured</h3>
              <p>Read reviews and see verified credentials before you book.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

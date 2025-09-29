'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  User, 
  Mail, 
  Lock, 
  ArrowRight,
  Check,
  Shield,
  Zap,
  Star,
  Phone
} from 'lucide-react';
import Link from 'next/link';

export default function TraderSignup() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    agreeToTerms: false,
    marketingOptIn: false
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[\d\s\-\+\(\)]+$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = 'You must agree to the terms and conditions';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // In real implementation, this would call your auth API
      // await signupTrader(formData);
      
      // Redirect to onboarding
      router.push('/trader/onboarding');
    } catch (error) {
      setErrors({ submit: 'Registration failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-page">
      <div className="container">
        <div className="signup-content">
          {/* Left Side - Benefits */}
          <div className="benefits-section">
            <div className="logo-area">
              <h2>Join Mancunian Trades</h2>
              <p>Start earning more with quality leads</p>
            </div>

            <div className="benefits-list">
              <div className="benefit-item">
                <div className="benefit-icon">
                  <Shield size={24} />
                </div>
                <div className="benefit-content">
                  <h4>Pre-Qualified Leads</h4>
                  <p>Every lead is verified and budget-approved before reaching you</p>
                </div>
              </div>

              <div className="benefit-item">
                <div className="benefit-icon">
                  <Zap size={24} />
                </div>
                <div className="benefit-content">
                  <h4>Instant Payments</h4>
                  <p>Get paid within 24 hours of job completion, no waiting</p>
                </div>
              </div>

              <div className="benefit-item">
                <div className="benefit-icon">
                  <Star size={24} />
                </div>
                <div className="benefit-content">
                  <h4>Premium Rates</h4>
                  <p>Earn £3,600+ more per year compared to other platforms</p>
                </div>
              </div>
            </div>

            <div className="social-proof">
              <div className="proof-stat">
                <span className="proof-number">2,400+</span>
                <span className="proof-label">Active Tradespeople</span>
              </div>
              <div className="proof-stat">
                <span className="proof-number">£2.8M+</span>
                <span className="proof-label">Paid to Traders</span>
              </div>
            </div>
          </div>

          {/* Right Side - Signup Form */}
          <div className="form-section">
            <div className="form-header">
              <h1>Create Your Account</h1>
              <p>Join thousands of traders earning more every month</p>
            </div>

            <form onSubmit={handleSubmit} className="signup-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="firstName">First Name *</label>
                  <div className="input-wrapper">
                    <User size={20} />
                    <input
                      type="text"
                      id="firstName"
                      value={formData.firstName}
                      onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                      placeholder="John"
                    />
                  </div>
                  {errors.firstName && <span className="error">{errors.firstName}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="lastName">Last Name *</label>
                  <div className="input-wrapper">
                    <User size={20} />
                    <input
                      type="text"
                      id="lastName"
                      value={formData.lastName}
                      onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                      placeholder="Smith"
                    />
                  </div>
                  {errors.lastName && <span className="error">{errors.lastName}</span>}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="email">Email Address *</label>
                <div className="input-wrapper">
                  <Mail size={20} />
                  <input
                    type="email"
                    id="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    placeholder="john@example.com"
                  />
                </div>
                {errors.email && <span className="error">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone Number *</label>
                <div className="input-wrapper">
                  <Phone size={20} />
                  <input
                    type="tel"
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    placeholder="07123 456789"
                  />
                </div>
                {errors.phone && <span className="error">{errors.phone}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="password">Password *</label>
                <div className="input-wrapper">
                  <Lock size={20} />
                  <input
                    type="password"
                    id="password"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    placeholder="At least 8 characters"
                  />
                </div>
                {errors.password && <span className="error">{errors.password}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password *</label>
                <div className="input-wrapper">
                  <Lock size={20} />
                  <input
                    type="password"
                    id="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                    placeholder="Repeat your password"
                  />
                </div>
                {errors.confirmPassword && <span className="error">{errors.confirmPassword}</span>}
              </div>

              <div className="checkbox-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.agreeToTerms}
                    onChange={(e) => setFormData({...formData, agreeToTerms: e.target.checked})}
                  />
                  <span className="checkmark">
                    {formData.agreeToTerms && <Check size={14} />}
                  </span>
                  <span>I agree to the <Link href="/terms">Terms of Service</Link> and <Link href="/privacy">Privacy Policy</Link> *</span>
                </label>
                {errors.agreeToTerms && <span className="error">{errors.agreeToTerms}</span>}
              </div>

              <div className="checkbox-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.marketingOptIn}
                    onChange={(e) => setFormData({...formData, marketingOptIn: e.target.checked})}
                  />
                  <span className="checkmark">
                    {formData.marketingOptIn && <Check size={14} />}
                  </span>
                  <span>Send me tips and updates to maximize my earnings</span>
                </label>
              </div>

              {errors.submit && (
                <div className="error-banner">
                  {errors.submit}
                </div>
              )}

              <button 
                type="submit" 
                className="btn-primary full-width"
                disabled={loading}
              >
                {loading ? (
                  'Creating Account...'
                ) : (
                  <>
                    Create Account & Start Onboarding
                    <ArrowRight size={20} />
                  </>
                )}
              </button>
            </form>

            <div className="form-footer">
              <p>Already have an account? <Link href="/trader/login">Sign in here</Link></p>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .signup-page {
          min-height: 100vh;
          background: var(--bg);
          display: flex;
          align-items: center;
          padding: 40px 0;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 20px;
          width: 100%;
        }

        .signup-content {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 60px;
          align-items: center;
        }

        .benefits-section {
          display: flex;
          flex-direction: column;
          gap: 40px;
        }

        .logo-area h2 {
          color: var(--primary);
          font-size: 2.5rem;
          margin-bottom: 8px;
        }

        .logo-area p {
          color: var(--muted);
          font-size: 1.25rem;
        }

        .benefits-list {
          display: flex;
          flex-direction: column;
          gap: 32px;
        }

        .benefit-item {
          display: flex;
          gap: 16px;
          align-items: flex-start;
        }

        .benefit-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 48px;
          height: 48px;
          background: rgba(255, 215, 0, 0.1);
          border-radius: 8px;
          color: var(--primary);
          flex-shrink: 0;
        }

        .benefit-content h4 {
          color: var(--fg);
          margin-bottom: 8px;
          font-size: 1.125rem;
        }

        .benefit-content p {
          color: var(--muted);
          line-height: 1.5;
        }

        .social-proof {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
        }

        .proof-stat {
          text-align: center;
          padding: 20px;
          background: var(--card);
          border-radius: 12px;
          border: 1px solid var(--border);
        }

        .proof-number {
          display: block;
          font-size: 2rem;
          font-weight: 700;
          color: var(--primary);
          margin-bottom: 4px;
        }

        .proof-label {
          color: var(--muted);
          font-size: 0.875rem;
        }

        .form-section {
          background: var(--card);
          border-radius: 16px;
          padding: 40px;
          border: 1px solid var(--border);
        }

        .form-header {
          text-align: center;
          margin-bottom: 32px;
        }

        .form-header h1 {
          color: var(--fg);
          margin-bottom: 8px;
        }

        .form-header p {
          color: var(--muted);
        }

        .signup-form {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .form-group label {
          font-weight: 600;
          color: var(--fg);
        }

        .input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-wrapper svg {
          position: absolute;
          left: 12px;
          color: var(--muted);
          z-index: 1;
        }

        .input-wrapper input {
          width: 100%;
          padding: 12px 16px 12px 44px;
          border: 2px solid var(--border);
          border-radius: 8px;
          background: var(--bg);
          color: var(--fg);
          font-size: 1rem;
          transition: border-color 0.2s ease;
        }

        .input-wrapper input:focus {
          outline: none;
          border-color: var(--primary);
        }

        .error {
          color: var(--error);
          font-size: 0.875rem;
          margin-top: 4px;
        }

        .checkbox-group {
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }

        .checkbox-label {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          cursor: pointer;
          line-height: 1.4;
        }

        .checkbox-label input[type="checkbox"] {
          display: none;
        }

        .checkmark {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 20px;
          height: 20px;
          border: 2px solid var(--border);
          border-radius: 4px;
          background: var(--bg);
          flex-shrink: 0;
          transition: all 0.2s ease;
        }

        .checkbox-label input[type="checkbox"]:checked + .checkmark {
          background: var(--primary);
          border-color: var(--primary);
          color: var(--bg);
        }

        .checkbox-label span {
          color: var(--muted);
          font-size: 0.875rem;
        }

        .checkbox-label a {
          color: var(--primary);
          text-decoration: underline;
        }

        .error-banner {
          background: rgba(220, 38, 127, 0.1);
          border: 1px solid rgba(220, 38, 127, 0.3);
          color: var(--error);
          padding: 12px 16px;
          border-radius: 8px;
          text-align: center;
        }

        .btn-primary {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 16px 24px;
          background: var(--primary);
          color: var(--bg);
          border: none;
          border-radius: 8px;
          font-weight: 600;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-primary:hover:not(:disabled) {
          background: var(--primary-hover);
          transform: translateY(-1px);
        }

        .btn-primary:disabled {
          opacity: 0.7;
          cursor: not-allowed;
          transform: none;
        }

        .full-width {
          width: 100%;
        }

        .form-footer {
          text-align: center;
          margin-top: 24px;
          padding-top: 24px;
          border-top: 1px solid var(--border);
        }

        .form-footer p {
          color: var(--muted);
        }

        .form-footer a {
          color: var(--primary);
          text-decoration: none;
          font-weight: 600;
        }

        .form-footer a:hover {
          text-decoration: underline;
        }

        @media (max-width: 1024px) {
          .signup-content {
            grid-template-columns: 1fr;
            gap: 40px;
          }

          .benefits-section {
            order: 2;
          }

          .form-section {
            order: 1;
          }
        }

        @media (max-width: 768px) {
          .form-row {
            grid-template-columns: 1fr;
          }

          .social-proof {
            grid-template-columns: 1fr;
          }

          .form-section {
            padding: 24px 20px;
          }

          .logo-area h2 {
            font-size: 2rem;
          }
        }
      `}</style>
    </div>
  );
}
'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();
      
      if (data.ok) {
        setIsSuccess(true);
      } else {
        setError(data.error || 'Failed to send reset email');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="auth-container">
        <div className="container">
          <div className="auth-wrapper">
            <div className="auth-card">
              <div className="auth-header">
                <div className="success-icon">📧</div>
                <h1>Check your email</h1>
                <p>
                  We&apos;ve sent a password reset link to <strong>{email}</strong>
                </p>
              </div>

              <div className="success-content">
                <div className="success-steps">
                  <div className="success-step">
                    <div className="step-number">1</div>
                    <p>Check your email inbox (and spam folder)</p>
                  </div>
                  <div className="success-step">
                    <div className="step-number">2</div>
                    <p>Click the &quot;Reset Password&quot; link</p>
                  </div>
                  <div className="success-step">
                    <div className="step-number">3</div>
                    <p>Create your new password</p>
                  </div>
                </div>

                <div className="auth-actions">
                  <button 
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setIsSuccess(false);
                      setEmail('');
                    }}
                  >
                    Try different email
                  </button>
                  <Link href="/auth/login" className="btn">
                    Back to Sign In
                  </Link>
                </div>
              </div>
            </div>

            <div className="auth-benefits">
              <div className="benefit-card">
                <div className="benefit-icon">🔒</div>
                <h3>Secure Reset</h3>
                <p>Password reset links expire after 24 hours for your security.</p>
              </div>
              <div className="benefit-card">
                <div className="benefit-icon">⚡</div>
                <h3>Quick Access</h3>
                <p>Get back to finding trusted trades or managing jobs instantly.</p>
              </div>
              <div className="benefit-card">
                <div className="benefit-icon">📱</div>
                <h3>Check Spam</h3>
                <p>Can&apos;t find the email? Check your spam or junk folder.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="container">
        <div className="auth-wrapper">
          <div className="auth-card">
            <div className="auth-header">
              <h1>Reset your password</h1>
              <p>Enter your email and we&apos;ll send you a reset link</p>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label htmlFor="email">
                  <div>Email address</div>
                </label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="Enter your email address"
                />
              </div>

              {error && (
                <div className="error-message">
                  {error}
                </div>
              )}

              <div className="auth-actions">
                <button 
                  type="submit" 
                  className="btn auth-submit"
                  disabled={isLoading}
                >
                  {isLoading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </div>
            </form>

            <div className="auth-footer">
              <p>
                Remember your password?{' '}
                <Link href="/auth/login" className="auth-link-primary">
                  Sign in
                </Link>
              </p>
            </div>
          </div>

          <div className="auth-benefits">
            <div className="benefit-card">
              <div className="benefit-icon">🔐</div>
              <h3>Account Security</h3>
              <p>We take your account security seriously with encrypted passwords.</p>
            </div>
            <div className="benefit-card">
              <div className="benefit-icon">🎯</div>
              <h3>Quick Recovery</h3>
              <p>Get back to your account within minutes with our simple process.</p>
            </div>
            <div className="benefit-card">
              <div className="benefit-icon">💡</div>
              <h3>Need Help?</h3>
              <p>Having trouble? Our support team is here to help you get back in.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

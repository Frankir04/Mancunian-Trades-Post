'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiClient } from '../../../lib/api-client';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Submit form and wait for API response
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      
      if (data.ok && data.user) {
        // Redirect based on user role
        const redirectPath = data.user.role === 'trader' 
          ? '/traders/dashboard' 
          : '/homeowners/dashboard';
        
        window.location.href = redirectPath;
      } else {
        setError(data.error || 'Login failed. Please check your credentials.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Network error. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-container" data-testid="login-page">
      <div className="container">
        <div className="auth-wrapper">
          <div className="auth-card">
            <div className="auth-header" role="banner">
              <h1>Welcome back</h1>
              <p>Sign in to your account to continue</p>
            </div>

            <form onSubmit={handleSubmit} className="auth-form" data-testid="login-form">
              <div className="form-group">
                <label htmlFor="email">
                  <div>Email address</div>
                </label>
                <input
                  type="email"
                  id="email"
                  data-testid="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="Enter your email"
                  aria-label="Email address"
                  aria-required="true"
                  aria-describedby={error ? "login-error" : undefined}
                  autoComplete="email"
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">
                  <div>Password</div>
                </label>
                <input
                  type="password"
                  id="password"
                  data-testid="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter your password"
                  aria-label="Password"
                  aria-required="true"
                  aria-describedby={error ? "login-error" : undefined}
                  autoComplete="current-password"
                />
              </div>

              {error && (
                <div 
                  className="error-message" 
                  id="login-error" 
                  data-testid="login-error" 
                  role="alert"
                >
                  {error}
                </div>
              )}

              <div className="auth-actions">
                <button 
                  type="submit" 
                  className="btn auth-submit"
                  data-testid="login-button"
                  disabled={isLoading}
                  aria-busy={isLoading}
                >
                  {isLoading ? 'Signing in...' : 'Sign in'}
                </button>

                <div className="auth-links">
                  <Link 
                    href="/auth/forgot-password" 
                    className="auth-link"
                    data-testid="forgot-password-link"
                  >
                    Forgot your password?
                  </Link>
                </div>
              </div>
            </form>

            <div className="auth-footer">
              <p>
                Don&apos;t have an account?{' '}
                <Link 
                  href="/auth/register" 
                  className="auth-link-primary"
                  data-testid="register-link"
                >
                  Sign up for free
                </Link>
              </p>
            </div>
          </div>

          <div className="auth-benefits" role="complementary" aria-label="Benefits">
            <div className="benefit-card">
              <div className="benefit-icon" role="img" aria-label="Fast service icon">⚡</div>
              <h3>Fast & Reliable</h3>
              <p>Get matched with verified traders in minutes, not days.</p>
            </div>
            <div className="benefit-card">
              <div className="benefit-icon" role="img" aria-label="Security icon">🛡️</div>
              <h3>Trusted Network</h3>
              <p>All professionals are verified and insured for your peace of mind.</p>
            </div>
            <div className="benefit-card">
              <div className="benefit-icon" role="img" aria-label="Smart matching icon">💡</div>
              <h3>Smart Matching</h3>
              <p>AI-powered matching ensures you get the right expert for your job.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

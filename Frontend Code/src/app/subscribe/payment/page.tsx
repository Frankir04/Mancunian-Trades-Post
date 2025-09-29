'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function PaymentPage() {
  const [isLoading, setIsLoading] = useState(false);

  const handlePayment = async () => {
    setIsLoading(true);
    
    // Simulate payment processing
    setTimeout(() => {
      window.location.href = '/subscribe/success';
    }, 2000);
  };

  return (
    <div className="payment-container">
      <div className="container">
        <div className="payment-content">
          <div className="payment-header">
            <div className="payment-icon">💳</div>
            <h1>Secure Payment</h1>
            <p>Complete your subscription with secure payment processing</p>
          </div>

          <div className="payment-form">
            <div className="payment-methods">
              <h3>Payment Method</h3>
              <div className="method-grid">
                <div className="payment-method active">
                  <span className="method-icon">💳</span>
                  <span>Credit/Debit Card</span>
                </div>
                <div className="payment-method">
                  <span className="method-icon">🏦</span>
                  <span>Bank Transfer</span>
                </div>
                <div className="payment-method">
                  <span className="method-icon">📱</span>
                  <span>Digital Wallet</span>
                </div>
              </div>
            </div>

            <div className="security-info">
              <div className="security-badge">
                <span className="lock-icon">🔒</span>
                <div>
                  <strong>256-bit SSL Encryption</strong>
                  <p>Your payment information is fully protected</p>
                </div>
              </div>
            </div>
          </div>

          <div className="payment-actions">
            <button 
              onClick={handlePayment}
              className="btn payment-submit"
              disabled={isLoading}
            >
              {isLoading ? 'Processing...' : 'Complete Payment'}
            </button>
            <Link href="/subscribe/checkout" className="btn-secondary">
              ← Back to Checkout
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function ConfirmationPage() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="confirmation-container">
        <div className="container">
          <div className="loading-state">
            <h1>Processing...</h1>
            <p>Please wait while we confirm your subscription...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="confirmation-container">
      <div className="container">
        <div className="confirmation-content">
          <div className="confirmation-header">
            <div className="confirmation-icon">⏳</div>
            <h1>Confirmation In Progress</h1>
            <p>We&apos;re processing your subscription. You&apos;ll receive an email confirmation shortly.</p>
          </div>

          <div className="confirmation-details">
            <div className="info-card">
              <h3>What happens next?</h3>
              <ul>
                <li>📧 Email confirmation within 5 minutes</li>
                <li>🔑 Account activation automatically</li>
                <li>📱 Welcome SMS with next steps</li>
              </ul>
            </div>
          </div>

          <div className="confirmation-actions">
            <Link href="/traders/dashboard" className="btn">
              Go to Dashboard
            </Link>
            <Link href="/subscribe" className="btn-secondary">
              View Plans
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
'use client';

import { useRouter } from 'next/navigation';
import { Shield, Star, Zap, ArrowRight, X } from 'lucide-react';
import { useState } from 'react';

interface SubscriptionWallProps {
  feature: string;
  currentTier: 'Starter' | 'Pro' | 'Elite';
  requiredTier: 'Pro' | 'Elite';
  children: React.ReactNode;
  showWall?: boolean;
}

const FEATURE_DESCRIPTIONS = {
  'AI_QUOTE_BUILDER': {
    name: 'AI Quote Builder',
    description: 'Generate professional quotes with AI assistance, smart pricing recommendations, and automated calculations.',
    benefits: ['AI-powered pricing suggestions', 'Professional quote templates', 'Automated calculations', 'Customer management']
  },
  'JOB_DESCRIPTION_AI': {
    name: 'Job Description AI',
    description: 'Analyze job descriptions with AI to understand complexity, suggest pricing, and identify key requirements.',
    benefits: ['AI job analysis', 'Complexity assessment', 'Pricing recommendations', 'Risk analysis']
  },
  'ANALYTICS_DASHBOARD': {
    name: 'Analytics Dashboard',
    description: 'Advanced analytics and insights about your business performance, lead conversion, and profitability.',
    benefits: ['Business insights', 'Performance tracking', 'Lead analytics', 'Revenue forecasting']
  }
};

const TIER_FEATURES = {
  Pro: ['AI Quote Builder', 'Job Description AI', 'Priority Support', 'Advanced Templates'],
  Elite: ['All Pro Features', 'Analytics Dashboard', 'Predictive Analytics', 'Premium Placement', 'Dedicated Account Manager']
};

const TIER_PRICING = {
  Pro: { monthly: 29, yearly: 290 },
  Elite: { monthly: 79, yearly: 790 }
};

export default function SubscriptionWall({ 
  feature, 
  currentTier, 
  requiredTier, 
  children, 
  showWall = true 
}: SubscriptionWallProps) {
  const router = useRouter();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  // Don't show wall if user has access
  if (currentTier === requiredTier || 
      (requiredTier === 'Pro' && currentTier === 'Elite') ||
      !showWall) {
    return <>{children}</>;
  }

  const featureInfo = FEATURE_DESCRIPTIONS[feature as keyof typeof FEATURE_DESCRIPTIONS] || {
    name: 'Premium Feature',
    description: 'This feature requires a higher subscription tier.',
    benefits: ['Enhanced capabilities', 'Professional tools', 'Priority support']
  };

  const handleUpgrade = () => {
    router.push(`/subscription?upgrade=${requiredTier}&feature=${feature}&billing=${billingCycle}`);
  };

  const handleDismiss = () => {
    router.push('/trader/dashboard');
  };

  return (
    <div className="subscription-wall-container">
      {/* Backdrop */}
      <div className="subscription-backdrop" />
      
      {/* Wall Content */}
      <div className="subscription-wall">
        <div className="wall-header">
          <button 
            onClick={handleDismiss}
            className="dismiss-button"
            aria-label="Close"
          >
            <X size={24} />
          </button>
          
          <div className="feature-icon">
            {requiredTier === 'Elite' ? <Star size={48} /> : <Zap size={48} />}
          </div>
          
          <h2>{featureInfo.name}</h2>
          <p className="feature-description">{featureInfo.description}</p>
        </div>

        <div className="wall-content">
          <div className="current-tier-info">
            <div className="tier-badge starter">
              <Shield size={16} />
              Current: {currentTier}
            </div>
          </div>

          <div className="upgrade-section">
            <h3>Upgrade to {requiredTier}</h3>
            
            <div className="billing-toggle">
              <button 
                className={billingCycle === 'monthly' ? 'active' : ''}
                onClick={() => setBillingCycle('monthly')}
              >
                Monthly
              </button>
              <button 
                className={billingCycle === 'yearly' ? 'active' : ''}
                onClick={() => setBillingCycle('yearly')}
              >
                Yearly
                <span className="savings">Save 17%</span>
              </button>
            </div>

            <div className="pricing">
              <div className="price">
                £{TIER_PRICING[requiredTier][billingCycle]}
                <span className="period">/{billingCycle === 'monthly' ? 'month' : 'year'}</span>
              </div>
              {billingCycle === 'yearly' && (
                <div className="yearly-note">
                  £{Math.round(TIER_PRICING[requiredTier].yearly / 12)}/month billed annually
                </div>
              )}
            </div>

            <div className="features-included">
              <h4>What's included:</h4>
              <ul>
                {featureInfo.benefits.map((benefit, index) => (
                  <li key={index}>
                    <span className="check">✓</span>
                    {benefit}
                  </li>
                ))}
              </ul>
              
              <div className="tier-features">
                <h5>All {requiredTier} features:</h5>
                <ul className="compact-list">
                  {TIER_FEATURES[requiredTier].map((feature, index) => (
                    <li key={index}>{feature}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="action-buttons">
              <button 
                onClick={handleUpgrade}
                className="upgrade-button"
              >
                Upgrade to {requiredTier}
                <ArrowRight size={16} />
              </button>
              
              <button 
                onClick={handleDismiss}
                className="dismiss-text-button"
              >
                Maybe Later
              </button>
            </div>
          </div>
        </div>

        {/* Blurred content preview */}
        <div className="content-preview">
          <div className="preview-blur">
            {children}
          </div>
          <div className="preview-overlay">
            <div className="unlock-message">
              <Shield size={24} />
              <span>Unlock this feature with {requiredTier}</span>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .subscription-wall-container {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .subscription-backdrop {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          backdrop-filter: blur(4px);
        }

        .subscription-wall {
          position: relative;
          max-width: 500px;
          max-height: 90vh;
          background: white;
          border-radius: 16px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
          overflow: hidden;
          animation: slideIn 0.3s ease-out;
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: scale(0.95) translateY(20px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        .wall-header {
          padding: 2rem;
          text-align: center;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          position: relative;
        }

        .dismiss-button {
          position: absolute;
          top: 1rem;
          right: 1rem;
          background: rgba(255, 255, 255, 0.2);
          border: none;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          cursor: pointer;
          transition: background 0.2s;
        }

        .dismiss-button:hover {
          background: rgba(255, 255, 255, 0.3);
        }

        .feature-icon {
          margin-bottom: 1rem;
          color: #ffd700;
        }

        .wall-header h2 {
          margin: 0 0 0.5rem 0;
          font-size: 1.5rem;
          font-weight: 600;
        }

        .feature-description {
          margin: 0;
          opacity: 0.9;
          line-height: 1.5;
        }

        .wall-content {
          padding: 2rem;
          max-height: 60vh;
          overflow-y: auto;
        }

        .current-tier-info {
          margin-bottom: 1.5rem;
        }

        .tier-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          border-radius: 20px;
          font-size: 0.875rem;
          font-weight: 500;
        }

        .tier-badge.starter {
          background: #f3f4f6;
          color: #374151;
        }

        .upgrade-section h3 {
          margin: 0 0 1rem 0;
          font-size: 1.25rem;
          color: #111827;
        }

        .billing-toggle {
          display: flex;
          background: #f3f4f6;
          border-radius: 8px;
          padding: 4px;
          margin-bottom: 1rem;
        }

        .billing-toggle button {
          flex: 1;
          padding: 0.5rem 1rem;
          border: none;
          background: none;
          border-radius: 6px;
          font-size: 0.875rem;
          cursor: pointer;
          position: relative;
          transition: all 0.2s;
        }

        .billing-toggle button.active {
          background: white;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .savings {
          position: absolute;
          top: -8px;
          right: -4px;
          background: #10b981;
          color: white;
          font-size: 0.625rem;
          padding: 2px 6px;
          border-radius: 4px;
        }

        .pricing {
          text-align: center;
          margin: 1.5rem 0;
        }

        .price {
          font-size: 2rem;
          font-weight: 700;
          color: #111827;
        }

        .period {
          font-size: 1rem;
          color: #6b7280;
          font-weight: 400;
        }

        .yearly-note {
          margin-top: 0.5rem;
          font-size: 0.875rem;
          color: #6b7280;
        }

        .features-included h4 {
          margin: 0 0 0.75rem 0;
          font-size: 1rem;
          color: #111827;
        }

        .features-included ul {
          list-style: none;
          padding: 0;
          margin: 0 0 1rem 0;
        }

        .features-included li {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.25rem 0;
          font-size: 0.875rem;
        }

        .check {
          color: #10b981;
          font-weight: 600;
        }

        .tier-features {
          margin-top: 1rem;
          padding-top: 1rem;
          border-top: 1px solid #e5e7eb;
        }

        .tier-features h5 {
          margin: 0 0 0.5rem 0;
          font-size: 0.875rem;
          color: #6b7280;
        }

        .compact-list {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.25rem;
        }

        .compact-list li {
          font-size: 0.75rem;
          color: #6b7280;
        }

        .action-buttons {
          margin-top: 2rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .upgrade-button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          width: 100%;
          padding: 0.75rem 1.5rem;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 8px;
          font-weight: 500;
          cursor: pointer;
          transition: transform 0.2s;
        }

        .upgrade-button:hover {
          transform: translateY(-1px);
        }

        .dismiss-text-button {
          background: none;
          border: none;
          color: #6b7280;
          cursor: pointer;
          font-size: 0.875rem;
          padding: 0.5rem;
        }

        .content-preview {
          position: relative;
          height: 200px;
          overflow: hidden;
        }

        .preview-blur {
          filter: blur(8px);
          opacity: 0.3;
          transform: scale(1.05);
          pointer-events: none;
        }

        .preview-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255, 255, 255, 0.9);
        }

        .unlock-message {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #6b7280;
          font-weight: 500;
        }
      `}</style>
    </div>
  );
}
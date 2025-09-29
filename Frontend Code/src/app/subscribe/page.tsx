'use client';

import { useState } from 'react';
import Link from 'next/link';

type Plan = {
  id: string;
  name: string;
  price: string;
  period: string;
  originalPrice?: string;
  savings?: string;
  features: string[];
  highlight?: boolean;
  popular?: boolean;
  buttonText: string;
};

export default function SubscribePage() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [selectedPlan, setSelectedPlan] = useState<string>('plus');

  const plans: Plan[] = [
    {
      id: 'starter',
      name: 'Starter',
      price: billingCycle === 'monthly' ? '£0' : '£0',
      period: billingCycle === 'monthly' ? '/mo' : '/year',
      features: [
        'Appear in search (lower priority)',
        '5 incoming job leads/month',
        'Basic profile and portfolio',
        'Manual quoting',
        'Standard reviews',
        'Email support',
      ],
      buttonText: 'Get Started Free',
    },
    {
      id: 'plus',
      name: 'Plus',
      price: billingCycle === 'monthly' ? '£39' : '£390',
      period: billingCycle === 'monthly' ? '/mo' : '/year',
      originalPrice: billingCycle === 'annual' ? '£468' : undefined,
      savings: billingCycle === 'annual' ? 'Save £78' : undefined,
      features: [
        'Priority search placement',
        '30 incoming job leads/month',
        'Quote Builder with templates',
        'CRM-lite pipeline + reminders',
        'Verification badge highlights',
        'Basic AI tools: quotes + review replies',
        'Priority support',
      ],
      buttonText: 'Start Plus',
      highlight: true,
      popular: true,
    },
    {
      id: 'pro',
      name: 'Pro',
      price: billingCycle === 'monthly' ? '£99' : '£990',
      period: billingCycle === 'monthly' ? '/mo' : '/year',
      originalPrice: billingCycle === 'annual' ? '£1188' : undefined,
      savings: billingCycle === 'annual' ? 'Save £198' : undefined,
      features: [
        'Top placement + "AI-Ready" badge',
        'Unlimited incoming job leads',
        'AI Matching Boost',
        'AI Quote Assistant (full)',
        'AI Review Responder (full)',
        'AI Profile Assistant',
        'Auto-follow-ups + smart scheduling',
        'Insights and benchmarks',
        'Dedicated account manager',
      ],
      buttonText: 'Go Pro',
    },
  ];

  const handlePlanSelect = (planId: string) => {
    setSelectedPlan(planId);
    
    if (planId === 'starter') {
      // Free plan - redirect to dashboard
      window.location.href = '/traders/dashboard';
      return;
    }

    // Paid plans - go to checkout
    window.location.href = `/subscribe/checkout?plan=${planId}&cycle=${billingCycle}`;
  };

  return (
    <div className="subscribe-container">
      <div className="container">
        <div className="subscribe-header">
          <h1>Choose Your Plan</h1>
          <p>Start free and upgrade as your business grows</p>
          
          <div className="billing-toggle">
            <button
              className={`billing-option ${billingCycle === 'monthly' ? 'active' : ''}`}
              onClick={() => setBillingCycle('monthly')}
            >
              Monthly
            </button>
            <button
              className={`billing-option ${billingCycle === 'annual' ? 'active' : ''}`}
              onClick={() => setBillingCycle('annual')}
            >
              Annual
              <span className="savings-badge">2 months free</span>
            </button>
          </div>
        </div>

        <div className="plans-grid">
          {plans.map((plan) => (
            <div 
              key={plan.id} 
              className={`plan-card ${plan.highlight ? 'highlight' : ''} ${selectedPlan === plan.id ? 'selected' : ''}`}
            >
              {plan.popular && <div className="popular-badge">Most Popular</div>}
              
              <div className="plan-header">
                <h3>{plan.name}</h3>
                <div className="price-section">
                  <div className="price">
                    {plan.price}
                    <span className="period">{plan.period}</span>
                  </div>
                  {plan.originalPrice && (
                    <div className="price-details">
                      <span className="original-price">{plan.originalPrice}</span>
                      <span className="savings">{plan.savings}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="plan-features">
                <ul>
                  {plan.features.map((feature, index) => (
                    <li key={index}>
                      <span className="feature-check">✓</span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="plan-action">
                <button 
                  className={`btn ${plan.highlight ? '' : 'btn-secondary'}`}
                  onClick={() => handlePlanSelect(plan.id)}
                >
                  {plan.buttonText}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="subscribe-features">
          <h2>Everything you need to grow your trade business</h2>
          <div className="features-grid">
            <div className="feature-item">
              <div className="feature-icon">🎯</div>
              <h3>Smart Matching</h3>
              <p>Our AI connects you with jobs that match your skills, location, and availability perfectly.</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">⚡</div>
              <h3>Quick Quotes</h3>
              <p>Generate professional quotes in seconds with our AI-powered Quote Builder.</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">📊</div>
              <h3>Business Insights</h3>
              <p>Track your performance, optimize your pricing, and grow your business with data.</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">🛡️</div>
              <h3>Trust & Safety</h3>
              <p>Verified profiles, secure payments, and comprehensive insurance coverage.</p>
            </div>
          </div>
        </div>

        <div className="subscribe-guarantee">
          <div className="guarantee-card">
            <div className="guarantee-icon">💯</div>
            <div className="guarantee-content">
              <h3>30-Day Money-Back Guarantee</h3>
              <p>Try any paid plan risk-free. If you&apos;re not completely satisfied, we&apos;ll refund your payment within 30 days.</p>
            </div>
          </div>
        </div>

        <div className="subscribe-footer">
          <p>
            Need help choosing?{' '}
            <Link href="/contact" className="footer-link">Contact our team</Link>
            {' '}or{' '}
            <Link href="/pricing" className="footer-link">compare all features</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

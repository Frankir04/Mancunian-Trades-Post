'use client';

import { useState } from 'react';
import { Check, X, ArrowRight, Calculator, TrendingUp, Shield, Star } from 'lucide-react';
import Link from 'next/link';

interface Plan {
  name: string;
  price: string;
  period: string;
  costPerLead: string;
  features: string[];
  cta: string;
  highlight?: boolean;
  savings?: string;
}

export default function PricingPage() {
  const [showComparison, setShowComparison] = useState(false);

  const plans: Plan[] = [
    {
      name: 'Starter',
      price: '£0',
      period: '/month',
      costPerLead: '£0',
      features: [
        'Up to 5 quality leads/month',
        'Basic profile listing',
        'Manual quote submission', 
        'Customer messaging',
        'Review management',
        'Mobile app access'
      ],
      cta: 'Start Free Trial',
      savings: 'Save £300/month vs competitors'
    },
    {
      name: 'Plus',
      price: '£39',
      period: '/month', 
      costPerLead: '£1.30',
      features: [
        'Up to 30 pre-qualified leads/month',
        'Priority search placement',
        'AI Quote Builder & templates',
        'Lead management CRM',
        'Verification badges',
        'Email & phone support',
        'Lead quality guarantee'
      ],
      cta: 'Choose Plus',
      highlight: true,
      savings: 'Save £120+/month vs competitors'
    },
    {
      name: 'Pro', 
      price: '£99',
      period: '/month',
      costPerLead: '£0.99',
      features: [
        'Unlimited qualified leads',
        'Top search placement',
        'Full AI Quote Assistant',
        'Advanced lead matching',
        'Priority phone support',
        'Performance analytics',
        'Dedicated account manager'
      ],
      cta: 'Go Professional',
      savings: 'Save £400+/month vs competitors'
    }
  ];

  const competitorData = [
    { name: 'Rated People', costPerLead: '£8-15', monthlyFee: '£0', totalCost30: '£240-450' },
    { name: 'MyBuilder', costPerLead: '£5-12', monthlyFee: '£0', totalCost30: '£150-360' },
    { name: 'Checkatrade', costPerLead: '£0', monthlyFee: '£159', totalCost30: '£159' },
    { name: 'Mancunian Trades', costPerLead: '£1.30', monthlyFee: '£39', totalCost30: '£78' }
  ];

  return (
    <div className="pricing-page">
      <div className="container">
        {/* Header */}
        <div className="pricing-header">
          <h1>Simple, Transparent Pricing</h1>
          <p>Choose the plan that fits your business. All plans include our lead quality guarantee.</p>
          
          <div className="value-props">
            <div className="value-prop">
              <TrendingUp size={24} />
              <span>Earn £3,600+ more per year</span>
            </div>
            <div className="value-prop">
              <Shield size={24} />
              <span>Pre-qualified leads only</span>
            </div>
            <div className="value-prop">
              <Star size={24} />
              <span>No commission fees</span>
            </div>
          </div>
        </div>

        {/* ROI Calculator */}
        <div className="roi-section">
          <div className="roi-header">
            <Calculator size={32} />
            <h2>Cost Comparison: Why We're 70% Cheaper</h2>
          </div>
          
          <div className="comparison-toggle">
            <button 
              className={showComparison ? 'active' : ''}
              onClick={() => setShowComparison(!showComparison)}
            >
              Compare vs Competitors
            </button>
          </div>

          {showComparison && (
            <div className="competitor-comparison">
              <h3>Cost for 30 Leads Per Month</h3>
              <div className="comparison-table">
                <div className="table-header">
                  <span>Platform</span>
                  <span>Cost Per Lead</span>
                  <span>Monthly Fee</span>
                  <span>Total Cost</span>
                </div>
                
                {competitorData.map((competitor, index) => (
                  <div 
                    key={competitor.name}
                    className={`table-row ${competitor.name === 'Mancunian Trades' ? 'highlighted' : ''}`}
                  >
                    <span className="platform-name">{competitor.name}</span>
                    <span>{competitor.costPerLead}</span>
                    <span>{competitor.monthlyFee}</span>
                    <span className="total-cost">{competitor.totalCost30}</span>
                  </div>
                ))}
              </div>
              
              <div className="savings-highlight">
                💰 <strong>You save £72-372 per month</strong> compared to other platforms
              </div>
            </div>
          )}
        </div>

        {/* Pricing Plans */}
        <div className="pricing-plans">
          {plans.map((plan, index) => (
            <div key={plan.name} className={`pricing-card ${plan.highlight ? 'featured' : ''}`}>
              {plan.highlight && <div className="popular-badge">Most Popular</div>}
              
              <div className="plan-header">
                <h3>{plan.name}</h3>
                <div className="plan-price">
                  <span className="price">{plan.price}</span>
                  <span className="period">{plan.period}</span>
                </div>
                <div className="cost-per-lead">
                  <strong>{plan.costPerLead}</strong> per lead
                </div>
                {plan.savings && (
                  <div className="savings">{plan.savings}</div>
                )}
              </div>

              <div className="plan-features">
                {plan.features.map((feature, idx) => (
                  <div key={idx} className="feature">
                    <Check size={16} />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>

              <Link href="/trader/signup" className="plan-cta">
                {plan.cta}
                <ArrowRight size={16} />
              </Link>
            </div>
          ))}
        </div>

        {/* Quality Guarantee */}
        <div className="quality-guarantee">
          <div className="guarantee-content">
            <Shield size={48} />
            <h2>Lead Quality Guarantee</h2>
            <p>
              Every lead is verified with real contact details and confirmed budget. 
              If a lead doesn't meet our quality standards, we'll credit your account 
              or provide a replacement lead at no charge.
            </p>
            
            <div className="guarantee-features">
              <div className="guarantee-item">
                <Check size={20} />
                <span>Verified customer contact details</span>
              </div>
              <div className="guarantee-item">
                <Check size={20} />
                <span>Confirmed project budget</span>
              </div>
              <div className="guarantee-item">
                <Check size={20} />
                <span>Real project requirements</span>
              </div>
              <div className="guarantee-item">
                <Check size={20} />
                <span>No time-wasters or fake enquiries</span>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ */}
        <div className="pricing-faq">
          <h2>Frequently Asked Questions</h2>
          
          <div className="faq-grid">
            <div className="faq-item">
              <h4>How do you keep costs so low?</h4>
              <p>We focus on efficiency and technology. Instead of expensive sales teams, we use AI to match leads, reducing overhead costs that we pass on as savings to you.</p>
            </div>
            
            <div className="faq-item">
              <h4>What makes leads "pre-qualified"?</h4>
              <p>Every customer confirms their budget, project timeline, and contact details before their request reaches you. No more wasted time on window shoppers.</p>
            </div>
            
            <div className="faq-item">
              <h4>Can I change plans anytime?</h4>
              <p>Yes, upgrade or downgrade your plan at any time. Changes take effect on your next billing cycle with no penalties.</p>
            </div>
            
            <div className="faq-item">
              <h4>What if I don't get quality leads?</h4>
              <p>Our lead quality guarantee ensures every lead meets our standards. If not, we provide credits or replacement leads immediately.</p>
            </div>
          </div>
        </div>

        {/* Final CTA */}
        <div className="final-cta">
          <h2>Ready to Start Earning More?</h2>
          <p>Be among the first tradespeople to join our new Manchester platform.</p>
          <Link href="/trader/signup" className="btn-primary large">
            Start Your Free Trial Today
            <ArrowRight size={20} />
          </Link>
        </div>
      </div>

      <style>{`
        .pricing-page {
          min-height: 100vh;
          background: var(--bg);
          padding: 60px 0;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 20px;
        }

        .pricing-header {
          text-align: center;
          margin-bottom: 60px;
        }

        .pricing-header h1 {
          color: var(--fg);
          font-size: 3rem;
          margin-bottom: 16px;
        }

        .pricing-header p {
          color: var(--muted);
          font-size: 1.25rem;
          margin-bottom: 40px;
        }

        .value-props {
          display: flex;
          justify-content: center;
          gap: 40px;
          flex-wrap: wrap;
        }

        .value-prop {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--fg);
          font-weight: 600;
        }

        .value-prop svg {
          color: var(--primary);
        }

        .roi-section {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: 40px;
          margin-bottom: 60px;
        }

        .roi-header {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          margin-bottom: 32px;
        }

        .roi-header svg {
          color: var(--primary);
        }

        .roi-header h2 {
          color: var(--fg);
        }

        .comparison-toggle {
          display: flex;
          justify-content: center;
          margin-bottom: 32px;
        }

        .comparison-toggle button {
          padding: 12px 24px;
          background: var(--primary);
          color: var(--bg);
          border: none;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .comparison-toggle button:hover {
          background: var(--primary-hover);
        }

        .competitor-comparison h3 {
          color: var(--fg);
          text-align: center;
          margin-bottom: 24px;
        }

        .comparison-table {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 1fr;
          gap: 16px;
          margin-bottom: 24px;
        }

        .table-header {
          display: contents;
          font-weight: 600;
          color: var(--fg);
        }

        .table-header span {
          padding: 12px;
          background: var(--border);
          border-radius: 8px 8px 0 0;
        }

        .table-row {
          display: contents;
        }

        .table-row span {
          padding: 12px;
          background: var(--bg);
          color: var(--muted);
          border: 1px solid var(--border);
        }

        .table-row.highlighted span {
          background: rgba(255, 215, 0, 0.1);
          border-color: var(--primary);
          color: var(--fg);
          font-weight: 600;
        }

        .platform-name {
          font-weight: 600 !important;
          color: var(--fg) !important;
        }

        .total-cost {
          font-weight: 600 !important;
        }

        .savings-highlight {
          text-align: center;
          padding: 16px;
          background: rgba(50, 205, 50, 0.1);
          border: 1px solid rgba(50, 205, 50, 0.3);
          border-radius: 8px;
          color: var(--fg);
          font-size: 1.125rem;
        }

        .pricing-plans {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 32px;
          margin-bottom: 80px;
        }

        .pricing-card {
          background: var(--card);
          border: 2px solid var(--border);
          border-radius: 16px;
          padding: 32px 24px;
          position: relative;
          transition: all 0.3s ease;
        }

        .pricing-card:hover {
          border-color: var(--primary);
          transform: translateY(-4px);
        }

        .pricing-card.featured {
          border-color: var(--primary);
          box-shadow: 0 8px 32px rgba(255, 215, 0, 0.2);
        }

        .popular-badge {
          position: absolute;
          top: -12px;
          left: 50%;
          transform: translateX(-50%);
          background: var(--primary);
          color: var(--bg);
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 0.875rem;
          font-weight: 600;
        }

        .plan-header {
          text-align: center;
          margin-bottom: 32px;
        }

        .plan-header h3 {
          color: var(--fg);
          font-size: 1.5rem;
          margin-bottom: 16px;
        }

        .plan-price {
          display: flex;
          align-items: baseline;
          justify-content: center;
          gap: 4px;
          margin-bottom: 8px;
        }

        .price {
          font-size: 3rem;
          font-weight: 700;
          color: var(--fg);
        }

        .period {
          color: var(--muted);
          font-size: 1rem;
        }

        .cost-per-lead {
          color: var(--primary);
          font-size: 1.125rem;
          margin-bottom: 12px;
        }

        .savings {
          color: var(--success);
          font-size: 0.875rem;
          font-weight: 600;
        }

        .plan-features {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 32px;
        }

        .feature {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .feature svg {
          color: var(--success);
          flex-shrink: 0;
        }

        .feature span {
          color: var(--muted);
        }

        .plan-cta {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          padding: 16px 24px;
          background: var(--primary);
          color: var(--bg);
          text-decoration: none;
          border-radius: 8px;
          font-weight: 600;
          transition: all 0.2s ease;
        }

        .plan-cta:hover {
          background: var(--primary-hover);
          transform: translateY(-1px);
        }

        .featured .plan-cta {
          background: var(--fg);
        }

        .featured .plan-cta:hover {
          background: var(--muted);
        }

        .quality-guarantee {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: 40px;
          text-align: center;
          margin-bottom: 80px;
        }

        .guarantee-content svg {
          color: var(--primary);
          margin-bottom: 24px;
        }

        .guarantee-content h2 {
          color: var(--fg);
          margin-bottom: 16px;
        }

        .guarantee-content p {
          color: var(--muted);
          font-size: 1.125rem;
          margin-bottom: 32px;
          max-width: 600px;
          margin-left: auto;
          margin-right: auto;
        }

        .guarantee-features {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 16px;
        }

        .guarantee-item {
          display: flex;
          align-items: center;
          gap: 8px;
          text-align: left;
        }

        .guarantee-item svg {
          color: var(--success);
          flex-shrink: 0;
        }

        .guarantee-item span {
          color: var(--muted);
        }

        .pricing-faq {
          margin-bottom: 80px;
        }

        .pricing-faq h2 {
          color: var(--fg);
          text-align: center;
          margin-bottom: 40px;
        }

        .faq-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
          gap: 32px;
        }

        .faq-item h4 {
          color: var(--fg);
          margin-bottom: 12px;
        }

        .faq-item p {
          color: var(--muted);
          line-height: 1.6;
        }

        .final-cta {
          text-align: center;
          padding: 60px 40px;
          background: var(--card);
          border-radius: 16px;
          border: 1px solid var(--border);
        }

        .final-cta h2 {
          color: var(--fg);
          margin-bottom: 16px;
        }

        .final-cta p {
          color: var(--muted);
          font-size: 1.125rem;
          margin-bottom: 32px;
        }

        .btn-primary.large {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 20px 32px;
          background: var(--primary);
          color: var(--bg);
          text-decoration: none;
          border-radius: 8px;
          font-weight: 600;
          font-size: 1.125rem;
          transition: all 0.2s ease;
        }

        .btn-primary.large:hover {
          background: var(--primary-hover);
          transform: translateY(-2px);
        }

        @media (max-width: 768px) {
          .pricing-header h1 {
            font-size: 2rem;
          }

          .value-props {
            flex-direction: column;
            align-items: center;
            gap: 16px;
          }

          .comparison-table {
            grid-template-columns: 1fr;
            gap: 8px;
          }

          .table-header span:first-child::before {
            content: "Platform: ";
            font-weight: normal;
          }

          .table-header span:nth-child(2)::before {
            content: "Per Lead: ";
            font-weight: normal;
          }

          .table-header span:nth-child(3)::before {
            content: "Monthly: ";
            font-weight: normal;
          }

          .table-header span:nth-child(4)::before {
            content: "Total: ";
            font-weight: normal;
          }

          .faq-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
'use client';

import { useState, useEffect } from 'react';
import { 
  CreditCard, 
  CheckCircle, 
  Crown,
  Star,
  Zap,
  Shield,
  AlertTriangle,
  Calendar,
  Users,
  TrendingUp,
  Download,
  Settings,
  X
} from 'lucide-react';

interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  interval: 'month' | 'year';
  features: string[];
  limits: {
    leads: number;
    quotes: number;
    storage: string;
    support: string;
  };
  popular?: boolean;
  current?: boolean;
}

interface PaymentMethod {
  id: string;
  type: 'card' | 'bank';
  last4: string;
  brand?: string;
  expiryMonth?: number;
  expiryYear?: number;
  isDefault: boolean;
}

interface Invoice {
  id: string;
  date: string;
  amount: number;
  status: 'paid' | 'pending' | 'overdue';
  description: string;
  downloadUrl: string;
}

interface Subscription {
  id: string;
  planId: string;
  status: 'active' | 'cancelled' | 'past_due' | 'trialing';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  trialEnd?: string;
}

export default function PaymentManagement() {
  const [activeTab, setActiveTab] = useState<'plans' | 'billing' | 'invoices'>('plans');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  const plans: SubscriptionPlan[] = [
    {
      id: 'starter',
      name: 'Starter',
      price: 29,
      interval: 'month',
      features: [
        'Up to 10 leads per month',
        'Basic quote builder',
        'Email support',
        'Standard lead verification',
        '1GB storage'
      ],
      limits: {
        leads: 10,
        quotes: 50,
        storage: '1GB',
        support: 'Email'
      }
    },
    {
      id: 'professional',
      name: 'Professional',
      price: 79,
      interval: 'month',
      features: [
        'Up to 50 leads per month',
        'Advanced quote builder with templates',
        'Priority phone support',
        'AI-powered lead scoring',
        '10GB storage',
        'Custom branding',
        'Analytics dashboard'
      ],
      limits: {
        leads: 50,
        quotes: 200,
        storage: '10GB',
        support: 'Phone + Email'
      },
      popular: true,
      current: true
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: 199,
      interval: 'month',
      features: [
        'Unlimited leads',
        'Full quote builder suite',
        'Dedicated account manager',
        'Advanced AI analytics',
        'Unlimited storage',
        'White-label solution',
        'API access',
        'Custom integrations'
      ],
      limits: {
        leads: -1, // Unlimited
        quotes: -1,
        storage: 'Unlimited',
        support: 'Dedicated Manager'
      }
    }
  ];

  // Mock data initialization
  useEffect(() => {
    setTimeout(() => {
      setSubscription({
        id: 'sub_professional_123',
        planId: 'professional',
        status: 'active',
        currentPeriodStart: '2024-01-01',
        currentPeriodEnd: '2024-02-01',
        cancelAtPeriodEnd: false
      });

      setPaymentMethods([
        {
          id: 'pm_1',
          type: 'card',
          last4: '4242',
          brand: 'visa',
          expiryMonth: 12,
          expiryYear: 2025,
          isDefault: true
        }
      ]);

      setInvoices([
        {
          id: 'inv_001',
          date: '2024-01-01',
          amount: 79,
          status: 'paid',
          description: 'Professional Plan - January 2024',
          downloadUrl: '#'
        },
        {
          id: 'inv_002',
          date: '2023-12-01',
          amount: 79,
          status: 'paid',
          description: 'Professional Plan - December 2023',
          downloadUrl: '#'
        }
      ]);
    }, 500);
  }, []);

  const handlePlanSelect = (plan: SubscriptionPlan) => {
    if (plan.current) return;
    setSelectedPlan(plan);
    setShowPaymentModal(true);
  };

  const handlePaymentSubmit = async () => {
    setLoading(true);
    
    // Simulate Stripe payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Update subscription
    if (selectedPlan) {
      setSubscription(prev => prev ? {
        ...prev,
        planId: selectedPlan.id
      } : null);
      
      // Update plan current status
      plans.forEach(plan => {
        plan.current = plan.id === selectedPlan.id;
      });
    }
    
    setLoading(false);
    setShowPaymentModal(false);
    setSelectedPlan(null);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'var(--success)';
      case 'paid': return 'var(--success)';
      case 'trialing': return 'var(--primary)';
      case 'pending': return 'var(--warning)';
      case 'past_due': return 'var(--warning)';
      case 'overdue': return 'var(--error)';
      case 'cancelled': return 'var(--error)';
      default: return 'var(--muted)';
    }
  };

  return (
    <div className="payment-management">
      <div className="container">
        {/* Header */}
        <div className="header">
          <div className="header-content">
            <h1>Subscription & Billing</h1>
            <p>Manage your subscription, payments, and invoices</p>
          </div>
          
          {subscription && (
            <div className="subscription-status">
              <div 
                className="status-indicator"
                style={{ backgroundColor: getStatusColor(subscription.status) }}
              ></div>
              <div className="status-content">
                <div className="status-label">Current Plan</div>
                <div className="status-value">
                  {plans.find(p => p.id === subscription.planId)?.name || 'Unknown'}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="tabs">
          <button 
            className={`tab ${activeTab === 'plans' ? 'active' : ''}`}
            onClick={() => setActiveTab('plans')}
          >
            <Crown size={20} />
            Plans
          </button>
          <button 
            className={`tab ${activeTab === 'billing' ? 'active' : ''}`}
            onClick={() => setActiveTab('billing')}
          >
            <CreditCard size={20} />
            Billing
          </button>
          <button 
            className={`tab ${activeTab === 'invoices' ? 'active' : ''}`}
            onClick={() => setActiveTab('invoices')}
          >
            <Calendar size={20} />
            Invoices
          </button>
        </div>

        {/* Plans Tab */}
        {activeTab === 'plans' && (
          <div className="plans-section">
            <div className="plans-header">
              <h2>Choose Your Plan</h2>
              <p>Select the plan that best fits your business needs</p>
            </div>

            <div className="plans-grid">
              {plans.map((plan) => (
                <div 
                  key={plan.id} 
                  className={`plan-card ${plan.popular ? 'popular' : ''} ${plan.current ? 'current' : ''}`}
                >
                  {plan.popular && (
                    <div className="popular-badge">
                      <Star size={16} />
                      Most Popular
                    </div>
                  )}
                  
                  {plan.current && (
                    <div className="current-badge">
                      <CheckCircle size={16} />
                      Current Plan
                    </div>
                  )}

                  <div className="plan-header">
                    <h3>{plan.name}</h3>
                    <div className="plan-price">
                      <span className="currency">£</span>
                      <span className="amount">{plan.price}</span>
                      <span className="interval">/{plan.interval}</span>
                    </div>
                  </div>

                  <div className="plan-features">
                    {plan.features.map((feature, index) => (
                      <div key={index} className="feature">
                        <CheckCircle size={16} />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>

                  <div className="plan-limits">
                    <div className="limit-item">
                      <Users size={16} />
                      <span>
                        {plan.limits.leads === -1 ? 'Unlimited' : plan.limits.leads} leads/month
                      </span>
                    </div>
                    <div className="limit-item">
                      <TrendingUp size={16} />
                      <span>
                        {plan.limits.quotes === -1 ? 'Unlimited' : plan.limits.quotes} quotes/month
                      </span>
                    </div>
                  </div>

                  <button 
                    className={`plan-button ${plan.current ? 'current' : ''}`}
                    onClick={() => handlePlanSelect(plan)}
                    disabled={plan.current}
                  >
                    {plan.current ? 'Current Plan' : 'Select Plan'}
                  </button>
                </div>
              ))}
            </div>

            <div className="plan-comparison">
              <h3>Compare Plans</h3>
              <div className="comparison-table">
                <div className="comparison-header">
                  <div>Feature</div>
                  <div>Starter</div>
                  <div>Professional</div>
                  <div>Enterprise</div>
                </div>
                
                <div className="comparison-row">
                  <div>Monthly Leads</div>
                  <div>10</div>
                  <div>50</div>
                  <div>Unlimited</div>
                </div>
                
                <div className="comparison-row">
                  <div>Quote Templates</div>
                  <div>Basic</div>
                  <div>Advanced</div>
                  <div>Custom</div>
                </div>
                
                <div className="comparison-row">
                  <div>AI Lead Scoring</div>
                  <div>Basic</div>
                  <div>✓</div>
                  <div>Advanced</div>
                </div>
                
                <div className="comparison-row">
                  <div>Support</div>
                  <div>Email</div>
                  <div>Phone + Email</div>
                  <div>Dedicated Manager</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Billing Tab */}
        {activeTab === 'billing' && (
          <div className="billing-section">
            {subscription && (
              <div className="subscription-details">
                <h2>Subscription Details</h2>
                
                <div className="subscription-card">
                  <div className="subscription-info">
                    <div className="info-item">
                      <span className="info-label">Plan:</span>
                      <span className="info-value">
                        {plans.find(p => p.id === subscription.planId)?.name}
                      </span>
                    </div>
                    
                    <div className="info-item">
                      <span className="info-label">Status:</span>
                      <span 
                        className="info-value status"
                        style={{ color: getStatusColor(subscription.status) }}
                      >
                        {subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)}
                      </span>
                    </div>
                    
                    <div className="info-item">
                      <span className="info-label">Next Billing Date:</span>
                      <span className="info-value">
                        {formatDate(subscription.currentPeriodEnd)}
                      </span>
                    </div>
                    
                    <div className="info-item">
                      <span className="info-label">Amount:</span>
                      <span className="info-value">
                        £{plans.find(p => p.id === subscription.planId)?.price}/month
                      </span>
                    </div>
                  </div>

                  <div className="subscription-actions">
                    <button className="action-btn secondary">
                      <Settings size={16} />
                      Manage Plan
                    </button>
                    
                    <button className="action-btn danger">
                      <X size={16} />
                      Cancel Subscription
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="payment-methods">
              <div className="section-header">
                <h2>Payment Methods</h2>
                <button className="add-payment-btn">
                  <CreditCard size={16} />
                  Add Payment Method
                </button>
              </div>

              <div className="payment-methods-list">
                {paymentMethods.map((method) => (
                  <div key={method.id} className="payment-method-card">
                    <div className="method-info">
                      <div className="method-icon">
                        <CreditCard size={20} />
                      </div>
                      
                      <div className="method-details">
                        <div className="method-type">
                          {method.brand?.toUpperCase()} **** {method.last4}
                        </div>
                        {method.type === 'card' && (
                          <div className="method-expiry">
                            Expires {method.expiryMonth?.toString().padStart(2, '0')}/{method.expiryYear}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="method-actions">
                      {method.isDefault && (
                        <span className="default-badge">Default</span>
                      )}
                      <button className="method-action">Edit</button>
                      <button className="method-action danger">Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="billing-alerts">
              <div className="alert">
                <Shield size={20} />
                <div className="alert-content">
                  <h4>Secure Payments</h4>
                  <p>All payments are processed securely through Stripe. We never store your card details.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Invoices Tab */}
        {activeTab === 'invoices' && (
          <div className="invoices-section">
            <div className="section-header">
              <h2>Billing History</h2>
              <p>View and download your invoices</p>
            </div>

            <div className="invoices-list">
              {invoices.map((invoice) => (
                <div key={invoice.id} className="invoice-card">
                  <div className="invoice-info">
                    <div className="invoice-date">{formatDate(invoice.date)}</div>
                    <div className="invoice-description">{invoice.description}</div>
                    <div className="invoice-amount">£{invoice.amount}</div>
                  </div>

                  <div className="invoice-actions">
                    <div 
                      className="invoice-status"
                      style={{ color: getStatusColor(invoice.status) }}
                    >
                      {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                    </div>
                    
                    <button className="download-btn">
                      <Download size={16} />
                      Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Payment Modal */}
        {showPaymentModal && selectedPlan && (
          <div className="modal-overlay">
            <div className="payment-modal">
              <div className="modal-header">
                <h3>Upgrade to {selectedPlan.name}</h3>
                <button 
                  className="close-modal"
                  onClick={() => setShowPaymentModal(false)}
                >
                  <X size={24} />
                </button>
              </div>

              <div className="modal-content">
                <div className="plan-summary">
                  <div className="summary-item">
                    <span>Plan:</span>
                    <span>{selectedPlan.name}</span>
                  </div>
                  <div className="summary-item">
                    <span>Billing:</span>
                    <span>Monthly</span>
                  </div>
                  <div className="summary-item total">
                    <span>Total:</span>
                    <span>£{selectedPlan.price}/month</span>
                  </div>
                </div>

                <div className="payment-form">
                  <h4>Payment Information</h4>
                  
                  <div className="form-group">
                    <label>Card Number</label>
                    <input type="text" placeholder="1234 5678 9012 3456" />
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label>Expiry Date</label>
                      <input type="text" placeholder="MM/YY" />
                    </div>
                    <div className="form-group">
                      <label>CVV</label>
                      <input type="text" placeholder="123" />
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label>Cardholder Name</label>
                    <input type="text" placeholder="John Smith" />
                  </div>
                </div>

                <div className="modal-actions">
                  <button 
                    className="cancel-btn"
                    onClick={() => setShowPaymentModal(false)}
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button 
                    className="confirm-btn"
                    onClick={handlePaymentSubmit}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <div className="loading-spinner"></div>
                        Processing...
                      </>
                    ) : (
                      <>
                        <Zap size={16} />
                        Upgrade Now
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .payment-management {
          min-height: 100vh;
          background: var(--bg);
          padding: 20px 0;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 20px;
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 32px;
        }

        .header-content h1 {
          color: var(--fg);
          margin-bottom: 8px;
        }

        .header-content p {
          color: var(--muted);
          font-size: 1.125rem;
        }

        .subscription-status {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px 20px;
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 8px;
        }

        .status-indicator {
          width: 12px;
          height: 12px;
          border-radius: 50%;
        }

        .status-label {
          font-size: 0.875rem;
          color: var(--muted);
        }

        .status-value {
          font-weight: 600;
          color: var(--fg);
        }

        .tabs {
          display: flex;
          border-bottom: 2px solid var(--border);
          margin-bottom: 32px;
        }

        .tab {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 24px;
          background: none;
          border: none;
          color: var(--muted);
          cursor: pointer;
          border-bottom: 2px solid transparent;
          transition: all 0.2s ease;
        }

        .tab.active {
          color: var(--primary);
          border-bottom-color: var(--primary);
        }

        .tab:hover {
          color: var(--fg);
        }

        .plans-section .plans-header {
          text-align: center;
          margin-bottom: 40px;
        }

        .plans-header h2 {
          color: var(--fg);
          margin-bottom: 8px;
        }

        .plans-header p {
          color: var(--muted);
          font-size: 1.125rem;
        }

        .plans-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 24px;
          margin-bottom: 48px;
        }

        .plan-card {
          background: var(--card);
          border: 2px solid var(--border);
          border-radius: 16px;
          padding: 32px 24px;
          position: relative;
          transition: all 0.2s ease;
        }

        .plan-card.popular {
          border-color: var(--primary);
          transform: scale(1.02);
        }

        .plan-card.current {
          border-color: var(--success);
          background: rgba(50, 205, 50, 0.02);
        }

        .popular-badge,
        .current-badge {
          position: absolute;
          top: -12px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 0.875rem;
          font-weight: 600;
        }

        .popular-badge {
          background: var(--primary);
          color: black;
        }

        .current-badge {
          background: var(--success);
          color: white;
        }

        .plan-header {
          text-align: center;
          margin-bottom: 24px;
        }

        .plan-header h3 {
          color: var(--fg);
          margin-bottom: 8px;
        }

        .plan-price {
          display: flex;
          align-items: baseline;
          justify-content: center;
          gap: 2px;
        }

        .currency {
          font-size: 1.25rem;
          color: var(--muted);
        }

        .amount {
          font-size: 2.5rem;
          font-weight: 700;
          color: var(--fg);
        }

        .interval {
          color: var(--muted);
        }

        .plan-features {
          margin-bottom: 24px;
        }

        .feature {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 0;
          color: var(--fg);
        }

        .feature svg {
          color: var(--success);
          flex-shrink: 0;
        }

        .plan-limits {
          margin-bottom: 24px;
          padding-top: 16px;
          border-top: 1px solid var(--border);
        }

        .limit-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 6px 0;
          color: var(--muted);
          font-size: 0.875rem;
        }

        .plan-button {
          width: 100%;
          padding: 12px 24px;
          background: var(--primary);
          color: black;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .plan-button:hover:not(:disabled) {
          background: rgba(255, 215, 0, 0.8);
        }

        .plan-button.current {
          background: var(--success);
          color: white;
          cursor: not-allowed;
        }

        .plan-comparison {
          margin-top: 48px;
        }

        .plan-comparison h3 {
          color: var(--fg);
          margin-bottom: 24px;
          text-align: center;
        }

        .comparison-table {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 1fr;
          gap: 1px;
          background: var(--border);
          border-radius: 8px;
          overflow: hidden;
        }

        .comparison-header,
        .comparison-row {
          display: contents;
        }

        .comparison-header > div {
          background: var(--card);
          padding: 16px;
          font-weight: 600;
          color: var(--fg);
        }

        .comparison-row > div {
          background: var(--card);
          padding: 12px 16px;
          color: var(--muted);
        }

        .comparison-row > div:first-child {
          font-weight: 500;
          color: var(--fg);
        }

        .billing-section {
          max-width: 800px;
        }

        .subscription-details {
          margin-bottom: 40px;
        }

        .subscription-details h2 {
          color: var(--fg);
          margin-bottom: 20px;
        }

        .subscription-card {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 24px;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }

        .subscription-info {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .info-item {
          display: flex;
          gap: 16px;
        }

        .info-label {
          color: var(--muted);
          min-width: 120px;
        }

        .info-value {
          color: var(--fg);
          font-weight: 500;
        }

        .info-value.status {
          font-weight: 600;
        }

        .subscription-actions {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .action-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          border: 2px solid var(--border);
          border-radius: 6px;
          background: var(--card);
          color: var(--fg);
          cursor: pointer;
          transition: all 0.2s ease;
          font-size: 0.875rem;
        }

        .action-btn:hover {
          border-color: var(--primary);
        }

        .action-btn.secondary {
          border-color: var(--muted);
        }

        .action-btn.danger {
          border-color: var(--error);
          color: var(--error);
        }

        .action-btn.danger:hover {
          background: rgba(220, 38, 127, 0.1);
        }

        .payment-methods {
          margin-bottom: 40px;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .section-header h2 {
          color: var(--fg);
        }

        .add-payment-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          background: var(--primary);
          color: black;
          border: none;
          border-radius: 6px;
          font-weight: 600;
          cursor: pointer;
        }

        .payment-methods-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .payment-method-card {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .method-info {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .method-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          background: var(--border);
          border-radius: 6px;
        }

        .method-type {
          font-weight: 600;
          color: var(--fg);
        }

        .method-expiry {
          font-size: 0.875rem;
          color: var(--muted);
        }

        .method-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .default-badge {
          padding: 4px 8px;
          background: rgba(50, 205, 50, 0.1);
          color: var(--success);
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .method-action {
          background: none;
          border: none;
          color: var(--primary);
          cursor: pointer;
          font-size: 0.875rem;
        }

        .method-action.danger {
          color: var(--error);
        }

        .billing-alerts .alert {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 16px;
          background: rgba(50, 205, 50, 0.1);
          border: 1px solid rgba(50, 205, 50, 0.3);
          border-radius: 8px;
          color: var(--success);
        }

        .alert svg {
          flex-shrink: 0;
          margin-top: 2px;
        }

        .alert-content h4 {
          margin-bottom: 4px;
          color: var(--success);
        }

        .alert-content p {
          color: var(--muted);
          font-size: 0.875rem;
        }

        .invoices-section .section-header {
          flex-direction: column;
          align-items: flex-start;
          gap: 4px;
        }

        .invoices-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .invoice-card {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .invoice-info {
          display: flex;
          gap: 24px;
          align-items: center;
        }

        .invoice-date {
          font-weight: 600;
          color: var(--fg);
          min-width: 100px;
        }

        .invoice-description {
          color: var(--muted);
          flex: 1;
        }

        .invoice-amount {
          font-weight: 600;
          color: var(--fg);
          min-width: 80px;
        }

        .invoice-actions {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .invoice-status {
          font-weight: 600;
          font-size: 0.875rem;
          text-transform: capitalize;
        }

        .download-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 12px;
          background: var(--primary);
          color: black;
          border: none;
          border-radius: 4px;
          font-size: 0.875rem;
          cursor: pointer;
        }

        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .payment-modal {
          background: var(--card);
          border-radius: 12px;
          width: 100%;
          max-width: 500px;
          margin: 20px;
          max-height: 90vh;
          overflow-y: auto;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 24px 24px 0;
          margin-bottom: 24px;
        }

        .modal-header h3 {
          color: var(--fg);
        }

        .close-modal {
          background: none;
          border: none;
          color: var(--muted);
          cursor: pointer;
          padding: 4px;
          border-radius: 4px;
        }

        .close-modal:hover {
          background: var(--border);
          color: var(--fg);
        }

        .modal-content {
          padding: 0 24px 24px;
        }

        .plan-summary {
          background: var(--bg);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 16px;
          margin-bottom: 24px;
        }

        .summary-item {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
        }

        .summary-item.total {
          border-top: 1px solid var(--border);
          margin-top: 8px;
          padding-top: 12px;
          font-weight: 600;
          color: var(--fg);
        }

        .payment-form h4 {
          color: var(--fg);
          margin-bottom: 16px;
        }

        .form-group {
          margin-bottom: 16px;
        }

        .form-group label {
          display: block;
          margin-bottom: 6px;
          color: var(--fg);
          font-weight: 500;
        }

        .form-group input {
          width: 100%;
          padding: 12px;
          background: var(--bg);
          color: var(--fg);
          border: 2px solid var(--border);
          border-radius: 6px;
          font-size: 1rem;
        }

        .form-group input:focus {
          outline: none;
          border-color: var(--primary);
        }

        .form-row {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 12px;
        }

        .modal-actions {
          display: flex;
          gap: 12px;
          margin-top: 24px;
        }

        .cancel-btn,
        .confirm-btn {
          flex: 1;
          padding: 12px 24px;
          border: none;
          border-radius: 6px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .cancel-btn {
          background: var(--border);
          color: var(--muted);
        }

        .cancel-btn:hover:not(:disabled) {
          background: var(--muted);
          color: var(--bg);
        }

        .confirm-btn {
          background: var(--primary);
          color: black;
        }

        .confirm-btn:hover:not(:disabled) {
          background: rgba(255, 215, 0, 0.8);
        }

        .confirm-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .loading-spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(0, 0, 0, 0.3);
          border-top: 2px solid black;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @media (max-width: 768px) {
          .header {
            flex-direction: column;
            gap: 16px;
            align-items: stretch;
          }

          .tabs {
            justify-content: space-between;
          }

          .tab {
            padding: 12px 16px;
          }

          .plans-grid {
            grid-template-columns: 1fr;
          }

          .plan-card.popular {
            transform: none;
          }

          .comparison-table {
            grid-template-columns: 1fr;
            gap: 0;
          }

          .comparison-header > div:not(:first-child),
          .comparison-row > div:not(:first-child) {
            display: none;
          }

          .subscription-card {
            flex-direction: column;
            gap: 20px;
            align-items: stretch;
          }

          .subscription-actions {
            flex-direction: row;
          }

          .invoice-info {
            flex-direction: column;
            align-items: flex-start;
            gap: 8px;
          }

          .invoice-actions {
            flex-direction: column;
            align-items: flex-end;
            gap: 8px;
          }

          .form-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
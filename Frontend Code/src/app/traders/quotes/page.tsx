'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Quote {
  id: string;
  leadId: string;
  jobTitle: string;
  homeowner: {
    name: string;
    location: string;
    verified: boolean;
  };
  quotedAmount: number;
  currency: 'GBP';
  description: string;
  breakdown: Array<{
    item: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }>;
  status: 'pending' | 'accepted' | 'declined' | 'expired' | 'withdrawn';
  submittedAt: string;
  expiresAt: string;
  validUntil: string;
  message?: string;
  terms: string[];
  timeline: {
    estimatedStart: string;
    estimatedCompletion: string;
    duration: string;
  };
}

const mockQuotes: Quote[] = [
  {
    id: 'Q001',
    leadId: 'L001',
    jobTitle: 'Kitchen Sink Installation',
    homeowner: {
      name: 'Sarah M.',
      location: 'Didsbury, Manchester',
      verified: true
    },
    quotedAmount: 350,
    currency: 'GBP',
    description: 'Supply and install new stainless steel kitchen sink with mixer tap',
    breakdown: [
      { item: 'Stainless steel sink', quantity: 1, unitPrice: 180, total: 180 },
      { item: 'Mixer tap', quantity: 1, unitPrice: 85, total: 85 },
      { item: 'Installation & materials', quantity: 1, unitPrice: 85, total: 85 }
    ],
    status: 'pending',
    submittedAt: '2024-01-15T14:30:00Z',
    expiresAt: '2024-01-22T14:30:00Z',
    validUntil: '2024-01-29T14:30:00Z',
    terms: [
      'Materials included in price',
      'Old sink disposal included',
      'Payment on completion',
      '12 month warranty on installation'
    ],
    timeline: {
      estimatedStart: '2024-01-17T09:00:00Z',
      estimatedCompletion: '2024-01-17T16:00:00Z',
      duration: 'Half day'
    }
  },
  {
    id: 'Q002',
    leadId: 'L002',
    jobTitle: 'Bathroom Radiator Repair',
    homeowner: {
      name: 'James T.',
      location: 'Northern Quarter, Manchester',
      verified: true
    },
    quotedAmount: 180,
    currency: 'GBP',
    description: 'Diagnose and repair bathroom radiator heating issue',
    breakdown: [
      { item: 'Diagnostic inspection', quantity: 1, unitPrice: 45, total: 45 },
      { item: 'Valve replacement', quantity: 1, unitPrice: 65, total: 65 },
      { item: 'System bleeding & testing', quantity: 1, unitPrice: 70, total: 70 }
    ],
    status: 'accepted',
    submittedAt: '2024-01-14T16:20:00Z',
    expiresAt: '2024-01-21T16:20:00Z',
    validUntil: '2024-01-28T16:20:00Z',
    message: 'Great quote and quick response time. When can you start?',
    terms: [
      'Gas Safe certified work',
      'Parts warranty included',
      'Same day completion if parts available'
    ],
    timeline: {
      estimatedStart: '2024-01-16T09:00:00Z',
      estimatedCompletion: '2024-01-16T12:00:00Z',
      duration: '2-3 hours'
    }
  },
  {
    id: 'Q003',
    leadId: 'L003',
    jobTitle: 'Outdoor Socket Installation',
    homeowner: {
      name: 'Emma L.',
      location: 'Chorlton, Manchester',
      verified: false
    },
    quotedAmount: 275,
    currency: 'GBP',
    description: 'Install weatherproof outdoor socket with RCD protection',
    breakdown: [
      { item: 'IP65 weatherproof socket', quantity: 1, unitPrice: 45, total: 45 },
      { item: 'RCD protection unit', quantity: 1, unitPrice: 85, total: 85 },
      { item: 'Cable & conduit', quantity: 1, unitPrice: 65, total: 65 },
      { item: 'Installation & certification', quantity: 1, unitPrice: 80, total: 80 }
    ],
    status: 'declined',
    submittedAt: '2024-01-13T11:15:00Z',
    expiresAt: '2024-01-20T11:15:00Z',
    validUntil: '2024-01-27T11:15:00Z',
    message: 'Thanks for the quote but we\'ve decided to go with a different electrician.',
    terms: [
      'Part P certification included',
      'Building regulations compliance',
      'Installation certificate provided',
      '2 year warranty on work'
    ],
    timeline: {
      estimatedStart: '2024-01-18T09:00:00Z',
      estimatedCompletion: '2024-01-18T15:00:00Z',
      duration: 'Full day'
    }
  }
];

export default function TraderQuotesPage() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'accepted' | 'declined'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'amount' | 'expiring'>('newest');
  const [expandedQuote, setExpandedQuote] = useState<string | null>(null);

  useEffect(() => {
    loadQuotes();
  }, []);

  const loadQuotes = async () => {
    setIsLoading(true);
    try {
      // TODO: Replace with actual API call
      // const response = await fetch('/api/trader/quotes');
      // const data = await response.json();
      // setQuotes(data);
      
      // Simulate loading
      await new Promise(resolve => setTimeout(resolve, 1000));
      setQuotes(mockQuotes);
    } catch (error) {
      console.error('Error loading quotes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleWithdrawQuote = async (quoteId: string) => {
    if (!confirm('Are you sure you want to withdraw this quote?')) return;
    
    try {
      // TODO: Replace with actual API call
      console.log('Withdrawing quote:', quoteId);
      setQuotes(prev => prev.map(quote => 
        quote.id === quoteId ? { ...quote, status: 'withdrawn' } : quote
      ));
    } catch (error) {
      console.error('Error withdrawing quote:', error);
    }
  };

  const getStatusBadge = (status: Quote['status']) => {
    const badges = {
      pending: { text: 'Pending', class: 'status-pending' },
      accepted: { text: 'Accepted', class: 'status-accepted' },
      declined: { text: 'Declined', class: 'status-declined' },
      expired: { text: 'Expired', class: 'status-expired' },
      withdrawn: { text: 'Withdrawn', class: 'status-withdrawn' }
    };
    return badges[status];
  };

  const filteredQuotes = quotes.filter(quote => {
    if (filter === 'all') return true;
    return quote.status === filter;
  });

  const sortedQuotes = [...filteredQuotes].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
      case 'amount':
        return b.quotedAmount - a.quotedAmount;
      case 'expiring':
        return new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime();
      default:
        return 0;
    }
  });

  const totalQuoted = quotes.reduce((sum, quote) => sum + quote.quotedAmount, 0);
  const acceptedValue = quotes
    .filter(quote => quote.status === 'accepted')
    .reduce((sum, quote) => sum + quote.quotedAmount, 0);

  if (isLoading) {
    return (
      <div className="container">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading your quotes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="quotes-header">
        <h1>Quotes Management</h1>
        <p>Track and manage your submitted quotes</p>
        <Link href="/traders/dashboard" className="btn-secondary">
          ← Back to Dashboard
        </Link>
      </div>

      <div className="quotes-stats">
        <div className="stat-card">
          <h3>Total Quoted</h3>
          <div className="stat-value">£{totalQuoted.toLocaleString()}</div>
        </div>
        <div className="stat-card">
          <h3>Accepted Value</h3>
          <div className="stat-value">£{acceptedValue.toLocaleString()}</div>
        </div>
        <div className="stat-card">
          <h3>Acceptance Rate</h3>
          <div className="stat-value">
            {quotes.length > 0 ? Math.round((quotes.filter(q => q.status === 'accepted').length / quotes.length) * 100) : 0}%
          </div>
        </div>
        <div className="stat-card">
          <h3>Pending Quotes</h3>
          <div className="stat-value">{quotes.filter(q => q.status === 'pending').length}</div>
        </div>
      </div>

      <div className="quotes-controls">
        <div className="filter-group">
          <label>Filter by status:</label>
          <select value={filter} onChange={(e) => setFilter(e.target.value as any)}>
            <option value="all">All Quotes</option>
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="declined">Declined</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Sort by:</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)}>
            <option value="newest">Newest First</option>
            <option value="amount">Highest Amount</option>
            <option value="expiring">Expiring Soon</option>
          </select>
        </div>
      </div>

      {sortedQuotes.length === 0 ? (
        <div className="empty-state">
          <h3>No quotes found</h3>
          <p>No quotes match your current filter. Start browsing leads to submit new quotes.</p>
          <Link href="/traders/leads" className="btn">
            Browse Leads
          </Link>
        </div>
      ) : (
        <div className="quotes-grid">
          {sortedQuotes.map((quote) => (
            <div key={quote.id} className="quote-card">
              <div className="quote-header">
                <div className="quote-title">
                  <h3>{quote.jobTitle}</h3>
                  <div className="quote-id">Quote #{quote.id}</div>
                </div>
                <div className="quote-amount">
                  £{quote.quotedAmount.toLocaleString()}
                </div>
                <span className={`status-badge ${getStatusBadge(quote.status).class}`}>
                  {getStatusBadge(quote.status).text}
                </span>
              </div>

              <div className="quote-details">
                <div className="homeowner-info">
                  <strong>{quote.homeowner.name}</strong>
                  {quote.homeowner.verified && <span className="verified-badge">✓ Verified</span>}
                  <span className="location">{quote.homeowner.location}</span>
                </div>

                <div className="quote-meta">
                  <div className="meta-item">
                    <strong>Submitted:</strong> {new Date(quote.submittedAt).toLocaleDateString()}
                  </div>
                  <div className="meta-item">
                    <strong>Expires:</strong> {new Date(quote.expiresAt).toLocaleDateString()}
                  </div>
                  <div className="meta-item">
                    <strong>Timeline:</strong> {quote.timeline.duration}
                  </div>
                </div>

                <div className="quote-description">
                  <p>{quote.description}</p>
                </div>

                {quote.message && (
                  <div className="homeowner-message">
                    <strong>Customer Message:</strong>
                    <p>"{quote.message}"</p>
                  </div>
                )}

                <button 
                  className="expand-toggle"
                  onClick={() => setExpandedQuote(expandedQuote === quote.id ? null : quote.id)}
                >
                  {expandedQuote === quote.id ? 'Hide Details' : 'Show Details'}
                </button>

                {expandedQuote === quote.id && (
                  <div className="quote-breakdown">
                    <h4>Quote Breakdown</h4>
                    <table className="breakdown-table">
                      <thead>
                        <tr>
                          <th>Item</th>
                          <th>Qty</th>
                          <th>Unit Price</th>
                          <th>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {quote.breakdown.map((item, index) => (
                          <tr key={index}>
                            <td>{item.item}</td>
                            <td>{item.quantity}</td>
                            <td>£{item.unitPrice}</td>
                            <td>£{item.total}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="total-row">
                          <td colSpan={3}><strong>Total</strong></td>
                          <td><strong>£{quote.quotedAmount}</strong></td>
                        </tr>
                      </tfoot>
                    </table>

                    <div className="quote-terms">
                      <h4>Terms & Conditions</h4>
                      <ul>
                        {quote.terms.map((term, index) => (
                          <li key={index}>{term}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>

              <div className="quote-actions">
                {quote.status === 'pending' && (
                  <>
                    <button 
                      className="btn-danger"
                      onClick={() => handleWithdrawQuote(quote.id)}
                    >
                      Withdraw Quote
                    </button>
                    <Link href={`/traders/quotes/${quote.id}/edit`} className="btn-secondary">
                      Edit Quote
                    </Link>
                  </>
                )}
                {quote.status === 'accepted' && (
                  <Link href={`/traders/jobs/${quote.leadId}`} className="btn">
                    View Job Details
                  </Link>
                )}
                <button className="btn-secondary">
                  Download PDF
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <style jsx>{`
        .quotes-header {
          margin-bottom: 2rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--border-color);
        }

        .quotes-stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .stat-card {
          background: var(--card-bg);
          padding: 1.5rem;
          border-radius: 8px;
          border: 1px solid var(--border-color);
          text-align: center;
        }

        .stat-card h3 {
          margin: 0 0 0.5rem 0;
          font-size: 0.875rem;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .stat-value {
          font-size: 2rem;
          font-weight: bold;
          color: var(--primary-color);
        }

        .quotes-controls {
          display: flex;
          align-items: center;
          gap: 2rem;
          margin-bottom: 2rem;
          padding: 1rem;
          background: var(--card-bg);
          border-radius: 8px;
          flex-wrap: wrap;
        }

        .filter-group {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .filter-group label {
          font-weight: 500;
        }

        .filter-group select {
          padding: 0.5rem;
          border: 1px solid var(--border-color);
          border-radius: 4px;
        }

        .quotes-grid {
          display: grid;
          gap: 1.5rem;
        }

        .quote-card {
          background: var(--card-bg);
          border: 1px solid var(--border-color);
          border-radius: 8px;
          padding: 1.5rem;
        }

        .quote-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1rem;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .quote-title h3 {
          margin: 0;
          color: var(--primary-color);
        }

        .quote-id {
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        .quote-amount {
          font-size: 1.5rem;
          font-weight: bold;
          color: var(--success-color);
        }

        .status-badge {
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .status-pending { background: #fff3e0; color: #f57c00; }
        .status-accepted { background: #e8f5e8; color: #2e7d32; }
        .status-declined { background: #ffebee; color: #c62828; }
        .status-expired { background: #f5f5f5; color: #616161; }
        .status-withdrawn { background: #f3e5f5; color: #7b1fa2; }

        .homeowner-info {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 1rem;
          flex-wrap: wrap;
        }

        .verified-badge {
          background: #4caf50;
          color: white;
          padding: 0.125rem 0.375rem;
          border-radius: 8px;
          font-size: 0.75rem;
        }

        .location {
          color: var(--text-secondary);
          font-size: 0.875rem;
        }

        .quote-meta {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 0.5rem;
          margin-bottom: 1rem;
        }

        .meta-item {
          font-size: 0.875rem;
        }

        .quote-description {
          margin-bottom: 1rem;
          padding: 1rem;
          background: var(--hover-bg);
          border-radius: 4px;
        }

        .quote-description p {
          margin: 0;
          color: var(--text-secondary);
        }

        .homeowner-message {
          margin-bottom: 1rem;
          padding: 1rem;
          background: #e3f2fd;
          border-radius: 4px;
          border-left: 4px solid var(--primary-color);
        }

        .homeowner-message p {
          margin: 0.5rem 0 0 0;
          font-style: italic;
        }

        .expand-toggle {
          background: none;
          border: 1px solid var(--border-color);
          padding: 0.5rem 1rem;
          border-radius: 4px;
          cursor: pointer;
          margin-bottom: 1rem;
          font-size: 0.875rem;
        }

        .expand-toggle:hover {
          background: var(--hover-bg);
        }

        .quote-breakdown {
          border-top: 1px solid var(--border-color);
          padding-top: 1rem;
          margin-top: 1rem;
        }

        .breakdown-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 1rem;
        }

        .breakdown-table th,
        .breakdown-table td {
          text-align: left;
          padding: 0.5rem;
          border-bottom: 1px solid var(--border-color);
        }

        .breakdown-table th {
          background: var(--hover-bg);
          font-weight: 600;
        }

        .total-row {
          border-top: 2px solid var(--border-color);
        }

        .quote-terms ul {
          margin: 0.5rem 0 0 1rem;
          padding: 0;
        }

        .quote-terms li {
          margin-bottom: 0.25rem;
          font-size: 0.875rem;
        }

        .quote-actions {
          display: flex;
          gap: 1rem;
          align-items: center;
          padding-top: 1rem;
          border-top: 1px solid var(--border-color);
          flex-wrap: wrap;
        }

        .btn-danger {
          background: #dc3545;
          color: white;
          border: none;
          padding: 0.5rem 1rem;
          border-radius: 4px;
          cursor: pointer;
          font-size: 0.875rem;
        }

        .btn-danger:hover {
          background: #c82333;
        }

        .empty-state {
          text-align: center;
          padding: 3rem 2rem;
          background: var(--card-bg);
          border-radius: 8px;
        }

        .loading-state {
          text-align: center;
          padding: 4rem 2rem;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid var(--border-color);
          border-top: 4px solid var(--primary-color);
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 1rem auto;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .quotes-stats {
            grid-template-columns: repeat(2, 1fr);
          }

          .quotes-controls {
            flex-direction: column;
            align-items: stretch;
          }

          .quote-header {
            flex-direction: column;
            align-items: stretch;
          }

          .quote-actions {
            flex-direction: column;
            align-items: stretch;
          }

          .breakdown-table {
            font-size: 0.875rem;
          }
        }
      `}</style>
    </div>
  );
}
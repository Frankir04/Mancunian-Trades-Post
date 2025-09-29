'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Lead {
  id: string;
  title: string;
  description: string;
  location: string;
  postcode: string;
  budget: {
    min: number;
    max: number;
    currency: 'GBP';
  };
  urgency: 'low' | 'medium' | 'high' | 'emergency';
  status: 'new' | 'viewed' | 'quoted' | 'accepted' | 'declined' | 'expired';
  category: string;
  postedAt: string;
  expiresAt: string;
  homeowner: {
    name: string;
    verified: boolean;
    rating?: number;
    reviewCount: number;
  };
  requirements: string[];
  images?: string[];
}

const mockLeads: Lead[] = [
  {
    id: '1',
    title: 'Kitchen Sink Installation',
    description: 'Need a new kitchen sink installed. Currently have a old ceramic sink that needs replacing with a stainless steel one.',
    location: 'Didsbury, Manchester',
    postcode: 'M20 2**',
    budget: { min: 200, max: 400, currency: 'GBP' },
    urgency: 'medium',
    status: 'new',
    category: 'Plumbing',
    postedAt: '2024-01-15T10:30:00Z',
    expiresAt: '2024-01-22T10:30:00Z',
    homeowner: {
      name: 'Sarah M.',
      verified: true,
      rating: 4.8,
      reviewCount: 12
    },
    requirements: ['Public liability insurance required', 'References preferred', 'Weekend work acceptable']
  },
  {
    id: '2',
    title: 'Bathroom Radiator Repair',
    description: 'Bathroom radiator not heating properly. May need bleeding or valve replacement.',
    location: 'Northern Quarter, Manchester',
    postcode: 'M1 1**',
    budget: { min: 100, max: 250, currency: 'GBP' },
    urgency: 'high',
    status: 'viewed',
    category: 'Heating',
    postedAt: '2024-01-14T14:20:00Z',
    expiresAt: '2024-01-21T14:20:00Z',
    homeowner: {
      name: 'James T.',
      verified: true,
      reviewCount: 5
    },
    requirements: ['Gas Safe certification required', 'Evening availability preferred']
  },
  {
    id: '3',
    title: 'Outdoor Socket Installation',
    description: 'Need weatherproof outdoor socket installed for garden lighting. RCD protection required.',
    location: 'Chorlton, Manchester',
    postcode: 'M21 9**',
    budget: { min: 150, max: 300, currency: 'GBP' },
    urgency: 'low',
    status: 'quoted',
    category: 'Electrical',
    postedAt: '2024-01-13T09:15:00Z',
    expiresAt: '2024-01-20T09:15:00Z',
    homeowner: {
      name: 'Emma L.',
      verified: false,
      reviewCount: 2
    },
    requirements: ['Part P qualified electrician', 'Building regs compliance', 'Certificate required']
  }
];

export default function TraderLeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'new' | 'viewed' | 'quoted'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'expiring' | 'budget'>('newest');

  useEffect(() => {
    loadLeads();
  }, []);

  const loadLeads = async () => {
    setIsLoading(true);
    try {
      // TODO: Replace with actual API call
      // const response = await fetch('/api/trader/leads');
      // const data = await response.json();
      // setLeads(data);
      
      // Simulate loading
      await new Promise(resolve => setTimeout(resolve, 1000));
      setLeads(mockLeads);
    } catch (error) {
      console.error('Error loading leads:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuoteRequest = async (leadId: string) => {
    try {
      // TODO: Replace with actual API call
      console.log('Requesting quote for lead:', leadId);
      // Update local state
      setLeads(prev => prev.map(lead => 
        lead.id === leadId ? { ...lead, status: 'quoted' } : lead
      ));
    } catch (error) {
      console.error('Error requesting quote:', error);
    }
  };

  const getUrgencyBadge = (urgency: Lead['urgency']) => {
    const badges = {
      low: { text: 'Low Priority', class: 'urgency-low' },
      medium: { text: 'Medium Priority', class: 'urgency-medium' },
      high: { text: 'High Priority', class: 'urgency-high' },
      emergency: { text: 'Emergency', class: 'urgency-emergency' }
    };
    return badges[urgency];
  };

  const getStatusBadge = (status: Lead['status']) => {
    const badges = {
      new: { text: 'New', class: 'status-new' },
      viewed: { text: 'Viewed', class: 'status-viewed' },
      quoted: { text: 'Quoted', class: 'status-quoted' },
      accepted: { text: 'Accepted', class: 'status-accepted' },
      declined: { text: 'Declined', class: 'status-declined' },
      expired: { text: 'Expired', class: 'status-expired' }
    };
    return badges[status];
  };

  const filteredLeads = leads.filter(lead => {
    if (filter === 'all') return true;
    return lead.status === filter;
  });

  const sortedLeads = [...filteredLeads].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime();
      case 'expiring':
        return new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime();
      case 'budget':
        return b.budget.max - a.budget.max;
      default:
        return 0;
    }
  });

  if (isLoading) {
    return (
      <div className="container">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading your leads...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="leads-header">
        <h1>Leads Management</h1>
        <p>View and respond to job opportunities in your area</p>
        <Link href="/traders/dashboard" className="btn-secondary">
          ← Back to Dashboard
        </Link>
      </div>

      <div className="leads-controls">
        <div className="filter-group">
          <label>Filter by status:</label>
          <select value={filter} onChange={(e) => setFilter(e.target.value as any)}>
            <option value="all">All Leads</option>
            <option value="new">New</option>
            <option value="viewed">Viewed</option>
            <option value="quoted">Quoted</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Sort by:</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)}>
            <option value="newest">Newest First</option>
            <option value="expiring">Expiring Soon</option>
            <option value="budget">Highest Budget</option>
          </select>
        </div>

        <div className="stats">
          <span className="stat-item">
            {leads.filter(l => l.status === 'new').length} New
          </span>
          <span className="stat-item">
            {leads.filter(l => l.status === 'quoted').length} Quoted
          </span>
        </div>
      </div>

      {sortedLeads.length === 0 ? (
        <div className="empty-state">
          <h3>No leads found</h3>
          <p>No leads match your current filter. Try adjusting your criteria or check back later for new opportunities.</p>
          <Link href="/traders/profile" className="btn">
            Update Your Profile
          </Link>
        </div>
      ) : (
        <div className="leads-grid">
          {sortedLeads.map((lead) => (
            <div key={lead.id} className={`lead-card ${lead.status === 'new' ? 'lead-new' : ''}`}>
              <div className="lead-header">
                <h3>{lead.title}</h3>
                <div className="lead-badges">
                  <span className={`urgency-badge ${getUrgencyBadge(lead.urgency).class}`}>
                    {getUrgencyBadge(lead.urgency).text}
                  </span>
                  <span className={`status-badge ${getStatusBadge(lead.status).class}`}>
                    {getStatusBadge(lead.status).text}
                  </span>
                </div>
              </div>

              <div className="lead-details">
                <p className="lead-description">{lead.description}</p>
                
                <div className="lead-meta">
                  <div className="meta-item">
                    <strong>Location:</strong> {lead.location}
                  </div>
                  <div className="meta-item">
                    <strong>Budget:</strong> £{lead.budget.min} - £{lead.budget.max}
                  </div>
                  <div className="meta-item">
                    <strong>Category:</strong> {lead.category}
                  </div>
                  <div className="meta-item">
                    <strong>Posted:</strong> {new Date(lead.postedAt).toLocaleDateString()}
                  </div>
                </div>

                <div className="homeowner-info">
                  <div className="homeowner-details">
                    <strong>{lead.homeowner.name}</strong>
                    {lead.homeowner.verified && <span className="verified-badge">✓ Verified</span>}
                    {lead.homeowner.rating && (
                      <span className="rating">
                        ⭐ {lead.homeowner.rating} ({lead.homeowner.reviewCount} reviews)
                      </span>
                    )}
                  </div>
                </div>

                {lead.requirements.length > 0 && (
                  <div className="requirements">
                    <strong>Requirements:</strong>
                    <ul>
                      {lead.requirements.map((req, index) => (
                        <li key={index}>{req}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="lead-actions">
                {lead.status === 'new' && (
                  <button 
                    className="btn btn-primary"
                    onClick={() => handleQuoteRequest(lead.id)}
                  >
                    Send Quote
                  </button>
                )}
                {lead.status === 'viewed' && (
                  <button 
                    className="btn btn-primary"
                    onClick={() => handleQuoteRequest(lead.id)}
                  >
                    Send Quote
                  </button>
                )}
                {lead.status === 'quoted' && (
                  <span className="quoted-status">Quote Sent</span>
                )}
                
                <button className="btn-secondary">
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <style jsx>{`
        .leads-header {
          margin-bottom: 2rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--border-color);
        }

        .leads-controls {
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

        .stats {
          margin-left: auto;
          display: flex;
          gap: 1rem;
        }

        .stat-item {
          padding: 0.25rem 0.75rem;
          background: var(--primary-color);
          color: white;
          border-radius: 12px;
          font-size: 0.875rem;
          font-weight: 500;
        }

        .leads-grid {
          display: grid;
          gap: 1.5rem;
        }

        .lead-card {
          background: var(--card-bg);
          border: 1px solid var(--border-color);
          border-radius: 8px;
          padding: 1.5rem;
          transition: border-color 0.2s ease;
        }

        .lead-card.lead-new {
          border-color: var(--primary-color);
          box-shadow: 0 0 0 1px var(--primary-color);
        }

        .lead-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1rem;
        }

        .lead-header h3 {
          margin: 0;
          color: var(--primary-color);
        }

        .lead-badges {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .urgency-badge, .status-badge {
          padding: 0.25rem 0.5rem;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .urgency-low { background: #e3f2fd; color: #1565c0; }
        .urgency-medium { background: #fff3e0; color: #f57c00; }
        .urgency-high { background: #ffebee; color: #c62828; }
        .urgency-emergency { background: #f3e5f5; color: #7b1fa2; }

        .status-new { background: #e8f5e8; color: #2e7d32; }
        .status-viewed { background: #fff3e0; color: #f57c00; }
        .status-quoted { background: #e3f2fd; color: #1565c0; }
        .status-accepted { background: #e8f5e8; color: #2e7d32; }
        .status-declined { background: #ffebee; color: #c62828; }
        .status-expired { background: #f5f5f5; color: #616161; }

        .lead-description {
          margin-bottom: 1rem;
          color: var(--text-secondary);
        }

        .lead-meta {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 0.5rem;
          margin-bottom: 1rem;
        }

        .meta-item {
          font-size: 0.875rem;
        }

        .homeowner-info {
          margin-bottom: 1rem;
          padding: 0.75rem;
          background: var(--hover-bg);
          border-radius: 4px;
        }

        .homeowner-details {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .verified-badge {
          background: #4caf50;
          color: white;
          padding: 0.125rem 0.375rem;
          border-radius: 8px;
          font-size: 0.75rem;
        }

        .rating {
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        .requirements {
          margin-bottom: 1rem;
        }

        .requirements ul {
          margin: 0.5rem 0 0 1rem;
          padding: 0;
        }

        .requirements li {
          margin-bottom: 0.25rem;
          font-size: 0.875rem;
        }

        .lead-actions {
          display: flex;
          gap: 1rem;
          align-items: center;
          padding-top: 1rem;
          border-top: 1px solid var(--border-color);
        }

        .quoted-status {
          color: var(--primary-color);
          font-weight: 500;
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
          .leads-controls {
            flex-direction: column;
            align-items: stretch;
          }

          .stats {
            margin-left: 0;
            justify-content: center;
          }

          .lead-header {
            flex-direction: column;
            gap: 1rem;
          }

          .lead-actions {
            flex-direction: column;
            align-items: stretch;
          }
        }
      `}</style>
    </div>
  );
}
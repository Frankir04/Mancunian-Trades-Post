'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Home, 
  Star, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  Calendar,
  MessageSquare,
  CreditCard,
  FileText,
  Settings,
  Plus,
  Search,
  Filter,
  ChevronRight,
  MapPin,
  Phone,
  Mail,
  Briefcase,
  TrendingUp,
  Award,
  Users,
  Calculator
} from 'lucide-react';

interface Job {
  id: string;
  title: string;
  description: string;
  category: string;
  status: 'posted' | 'quoted' | 'in_progress' | 'completed' | 'cancelled';
  datePosted: string;
  budget: string;
  location: string;
  quotesReceived: number;
  traderName?: string;
  traderRating?: number;
  completionDate?: string;
}

interface Quote {
  id: string;
  jobId: string;
  jobTitle: string;
  traderName: string;
  traderRating: number;
  amount: number;
  description: string;
  timeframe: string;
  dateReceived: string;
  status: 'pending' | 'accepted' | 'rejected';
}

export default function HomeownerDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'jobs' | 'quotes' | 'history'>('overview');

  // Mock data
  const [jobs] = useState<Job[]>([
    {
      id: '1',
      title: 'Kitchen Renovation',
      description: 'Complete kitchen refit including new cabinets, appliances, and flooring',
      category: 'Building',
      status: 'in_progress',
      datePosted: '2024-03-15',
      budget: '£8,000 - £12,000',
      location: 'Didsbury, Manchester',
      quotesReceived: 5,
      traderName: 'Manchester Build Co.',
      traderRating: 4.8
    },
    {
      id: '2',
      title: 'Boiler Service & Repair',
      description: 'Annual boiler service and fix heating issues in main bedroom',
      category: 'Heating',
      status: 'completed',
      datePosted: '2024-03-10',
      budget: '£150 - £300',
      location: 'Chorlton, Manchester',
      quotesReceived: 3,
      traderName: 'HeatPro Services',
      traderRating: 4.9,
      completionDate: '2024-03-12'
    },
    {
      id: '3',
      title: 'Garden Landscaping',
      description: 'Design and install new patio area with flower beds and lawn',
      category: 'Gardening',
      status: 'quoted',
      datePosted: '2024-03-20',
      budget: '£2,000 - £3,500',
      location: 'Sale, Manchester',
      quotesReceived: 4
    }
  ]);

  const [quotes] = useState<Quote[]>([
    {
      id: '1',
      jobId: '3',
      jobTitle: 'Garden Landscaping',
      traderName: 'Green Thumb Landscaping',
      traderRating: 4.7,
      amount: 2850,
      description: 'Complete garden transformation with premium materials',
      timeframe: '2 weeks',
      dateReceived: '2024-03-22',
      status: 'pending'
    },
    {
      id: '2',
      jobId: '3',
      jobTitle: 'Garden Landscaping', 
      traderName: 'Manchester Gardens Ltd',
      traderRating: 4.9,
      amount: 3200,
      description: 'Professional landscaping with 2-year guarantee',
      timeframe: '10 days',
      dateReceived: '2024-03-21',
      status: 'pending'
    }
  ]);

  useEffect(() => {
    // Mock authentication check for demo
    setTimeout(() => {
      setIsAuthenticated(true);
      setLoading(false);
    }, 500);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'status-success';
      case 'in_progress': return 'status-warning';
      case 'quoted': return 'status-info';
      case 'posted': return 'status-neutral';
      default: return 'status-neutral';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle size={16} />;
      case 'in_progress': return <Clock size={16} />;
      case 'quoted': return <MessageSquare size={16} />;
      case 'posted': return <Calendar size={16} />;
      default: return <AlertTriangle size={16} />;
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="dashboard-container">
        <div className="auth-prompt">
          <div className="auth-card">
            <div className="auth-icon">
              <Home size={48} />
            </div>
            <h1>Homeowner Dashboard</h1>
            <p>Please sign in as a homeowner to view your dashboard and manage your projects.</p>
            <Link href="/auth/login" className="btn-primary">
              <Users size={20} />
              Sign in as Demo Homeowner
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="header-content">
          <div className="header-info">
            <h1>Welcome back, Sarah! 👋</h1>
            <p>Manage your home improvement projects and connect with trusted tradespeople</p>
          </div>
          <div className="header-actions">
            <Link href="/homeowners/post-job" className="btn-primary">
              <Plus size={20} />
              Post New Job
            </Link>
          </div>
        </div>
      </div>

      <div className="dashboard-nav">
        <button 
          className={activeTab === 'overview' ? 'active' : ''}
          onClick={() => setActiveTab('overview')}
        >
          <Home size={20} />
          Overview
        </button>
        <button 
          className={activeTab === 'jobs' ? 'active' : ''}
          onClick={() => setActiveTab('jobs')}
        >
          <Briefcase size={20} />
          My Jobs ({jobs.length})
        </button>
        <button 
          className={activeTab === 'quotes' ? 'active' : ''}
          onClick={() => setActiveTab('quotes')}
        >
          <FileText size={20} />
          Quotes ({quotes.filter(q => q.status === 'pending').length})
        </button>
        <button 
          className={activeTab === 'history' ? 'active' : ''}
          onClick={() => setActiveTab('history')}
        >
          <Clock size={20} />
          History
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'overview' && (
          <div className="overview-content">
            {/* Stats Cards */}
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">
                  <Briefcase size={24} />
                </div>
                <div className="stat-content">
                  <h3>{jobs.length}</h3>
                  <p>Total Jobs</p>
                </div>
              </div>
              
              <div className="stat-card">
                <div className="stat-icon active">
                  <Clock size={24} />
                </div>
                <div className="stat-content">
                  <h3>{jobs.filter(j => j.status === 'in_progress').length}</h3>
                  <p>In Progress</p>
                </div>
              </div>
              
              <div className="stat-card">
                <div className="stat-icon pending">
                  <MessageSquare size={24} />
                </div>
                <div className="stat-content">
                  <h3>{quotes.filter(q => q.status === 'pending').length}</h3>
                  <p>Pending Quotes</p>
                </div>
              </div>
              
              <div className="stat-card">
                <div className="stat-icon success">
                  <CheckCircle size={24} />
                </div>
                <div className="stat-content">
                  <h3>{jobs.filter(j => j.status === 'completed').length}</h3>
                  <p>Completed</p>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="activity-section">
              <div className="section-header">
                <h2>Recent Activity</h2>
                <Link href="#" className="view-all">
                  View All <ChevronRight size={16} />
                </Link>
              </div>
              
              <div className="activity-list">
                <div className="activity-item">
                  <div className="activity-icon completed">
                    <CheckCircle size={20} />
                  </div>
                  <div className="activity-content">
                    <h4>Boiler Service & Repair completed</h4>
                    <p>HeatPro Services finished the job • 2 days ago</p>
                  </div>
                  <div className="activity-action">
                    <button className="btn-ghost">
                      <Star size={16} />
                      Leave Review
                    </button>
                  </div>
                </div>
                
                <div className="activity-item">
                  <div className="activity-icon new">
                    <MessageSquare size={20} />
                  </div>
                  <div className="activity-content">
                    <h4>New quote received for Garden Landscaping</h4>
                    <p>Manchester Gardens Ltd sent a quote • 1 day ago</p>
                  </div>
                  <div className="activity-action">
                    <button className="btn-primary-small">View Quote</button>
                  </div>
                </div>
                
                <div className="activity-item">
                  <div className="activity-icon progress">
                    <TrendingUp size={20} />
                  </div>
                  <div className="activity-content">
                    <h4>Kitchen Renovation progress update</h4>
                    <p>Manchester Build Co. shared photos • 3 days ago</p>
                  </div>
                  <div className="activity-action">
                    <button className="btn-ghost">View Update</button>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="quick-actions">
              <h2>Quick Actions</h2>
              <div className="actions-grid">
                <Link href="/homeowners" className="action-card">
                  <Plus size={24} />
                  <h3>Post New Job</h3>
                  <p>Get quotes from local tradespeople</p>
                </Link>
                
                <Link href="/traders" className="action-card">
                  <Search size={24} />
                  <h3>Find Traders</h3>
                  <p>Browse verified professionals</p>
                </Link>
                
                <Link href="/quote-assistant" className="action-card">
                  <Calculator size={24} />
                  <h3>Quote Assistant</h3>
                  <p>Get instant price estimates</p>
                </Link>
                
                <Link href="/settings" className="action-card">
                  <Settings size={24} />
                  <h3>Account Settings</h3>
                  <p>Manage your preferences</p>
                </Link>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'jobs' && (
          <div className="jobs-content">
            <div className="content-header">
              <h2>My Jobs</h2>
              <div className="content-actions">
                <div className="search-box">
                  <Search size={20} />
                  <input type="text" placeholder="Search jobs..." />
                </div>
                <button className="btn-ghost">
                  <Filter size={20} />
                  Filter
                </button>
              </div>
            </div>
            
            <div className="jobs-list">
              {jobs.map(job => (
                <div key={job.id} className="job-card">
                  <div className="job-header">
                    <div className="job-title">
                      <h3>{job.title}</h3>
                      <span className={`status-badge ${getStatusColor(job.status)}`}>
                        {getStatusIcon(job.status)}
                        {job.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="job-budget">{job.budget}</div>
                  </div>
                  
                  <div className="job-details">
                    <p className="job-description">{job.description}</p>
                    <div className="job-meta">
                      <span><MapPin size={14} /> {job.location}</span>
                      <span><Calendar size={14} /> Posted {new Date(job.datePosted).toLocaleDateString()}</span>
                      <span><MessageSquare size={14} /> {job.quotesReceived} quotes</span>
                    </div>
                  </div>
                  
                  {job.traderName && (
                    <div className="job-trader">
                      <div className="trader-info">
                        <strong>{job.traderName}</strong>
                        <div className="trader-rating">
                          <Star size={14} className="filled" />
                          <span>{job.traderRating}</span>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div className="job-actions">
                    <button className="btn-ghost">View Details</button>
                    {job.status === 'quoted' && (
                      <button className="btn-primary-small">Review Quotes</button>
                    )}
                    {job.status === 'completed' && (
                      <button className="btn-primary-small">
                        <Star size={16} />
                        Leave Review
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'quotes' && (
          <div className="quotes-content">
            <div className="content-header">
              <h2>Quotes Awaiting Review</h2>
              <p>{quotes.filter(q => q.status === 'pending').length} quotes need your attention</p>
            </div>
            
            <div className="quotes-list">
              {quotes.filter(q => q.status === 'pending').map(quote => (
                <div key={quote.id} className="quote-card">
                  <div className="quote-header">
                    <div className="quote-job">
                      <h3>{quote.jobTitle}</h3>
                      <span className="quote-date">Received {new Date(quote.dateReceived).toLocaleDateString()}</span>
                    </div>
                    <div className="quote-amount">£{quote.amount.toLocaleString()}</div>
                  </div>
                  
                  <div className="quote-trader">
                    <div className="trader-info">
                      <strong>{quote.traderName}</strong>
                      <div className="trader-rating">
                        <Star size={14} className="filled" />
                        <span>{quote.traderRating}</span>
                      </div>
                    </div>
                    <div className="quote-timeframe">
                      <Clock size={14} />
                      <span>{quote.timeframe}</span>
                    </div>
                  </div>
                  
                  <p className="quote-description">{quote.description}</p>
                  
                  <div className="quote-actions">
                    <button className="btn-ghost">View Full Quote</button>
                    <button className="btn-ghost">Message Trader</button>
                    <button className="btn-primary-small">Accept Quote</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .dashboard-container {
          min-height: 100vh;
          background: var(--bg);
          padding: 0;
        }

        .loading-spinner {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 60vh;
          gap: 16px;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid var(--border);
          border-top: 3px solid var(--primary);
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .auth-prompt {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 80vh;
          padding: 20px;
        }

        .auth-card {
          background: var(--card);
          border: 2px solid var(--border);
          border-radius: 16px;
          padding: 48px 40px;
          text-align: center;
          max-width: 400px;
          width: 100%;
        }

        .auth-icon {
          color: var(--primary);
          margin-bottom: 24px;
        }

        .auth-card h1 {
          color: var(--fg);
          margin-bottom: 16px;
        }

        .auth-card p {
          color: var(--muted);
          margin-bottom: 32px;
          line-height: 1.6;
        }

        .dashboard-header {
          background: var(--card);
          border-bottom: 1px solid var(--border);
          padding: 32px 0;
        }

        .header-content {
          max-width: 1400px;
          margin: 0 auto;
          padding: 0 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 24px;
        }

        .header-info h1 {
          color: var(--fg);
          margin-bottom: 8px;
          font-size: 2rem;
        }

        .header-info p {
          color: var(--muted);
          font-size: 1.125rem;
        }

        .header-actions {
          flex-shrink: 0;
        }

        .dashboard-nav {
          background: var(--card);
          border-bottom: 1px solid var(--border);
          padding: 0 24px;
          max-width: 1400px;
          margin: 0 auto;
          display: flex;
          gap: 4px;
          overflow-x: auto;
        }

        .dashboard-nav button {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 16px 24px;
          background: none;
          border: none;
          color: var(--muted);
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
          border-bottom: 3px solid transparent;
          white-space: nowrap;
        }

        .dashboard-nav button:hover {
          color: var(--fg);
          background: rgba(255, 215, 0, 0.05);
        }

        .dashboard-nav button.active {
          color: var(--primary);
          border-bottom-color: var(--primary);
          background: rgba(255, 215, 0, 0.08);
        }

        .dashboard-content {
          max-width: 1400px;
          margin: 0 auto;
          padding: 32px 24px;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 20px;
          margin-bottom: 40px;
        }

        .stat-card {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 24px;
          display: flex;
          align-items: center;
          gap: 16px;
          transition: all 0.2s ease;
        }

        .stat-card:hover {
          border-color: var(--primary);
          transform: translateY(-2px);
          box-shadow: var(--shadow-md);
        }

        .stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255, 215, 0, 0.1);
          color: var(--primary);
        }

        .stat-icon.active {
          background: rgba(255, 165, 0, 0.1);
          color: var(--warning);
        }

        .stat-icon.pending {
          background: rgba(59, 130, 246, 0.1);
          color: var(--blue-500);
        }

        .stat-icon.success {
          background: rgba(34, 197, 94, 0.1);
          color: var(--success);
        }

        .stat-content h3 {
          font-size: 2rem;
          font-weight: 700;
          color: var(--fg);
          margin-bottom: 4px;
        }

        .stat-content p {
          color: var(--muted);
          font-weight: 500;
        }

        .activity-section {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: 32px;
          margin-bottom: 40px;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }

        .section-header h2 {
          color: var(--fg);
          font-size: 1.5rem;
        }

        .view-all {
          display: flex;
          align-items: center;
          gap: 4px;
          color: var(--primary);
          text-decoration: none;
          font-weight: 500;
          transition: all 0.2s ease;
        }

        .view-all:hover {
          color: var(--primary-hover);
        }

        .activity-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .activity-item {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 215, 0, 0.1);
          border-radius: 12px;
          transition: all 0.2s ease;
        }

        .activity-item:hover {
          background: rgba(255, 215, 0, 0.05);
          border-color: rgba(255, 215, 0, 0.2);
        }

        .activity-icon {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .activity-icon.completed {
          background: rgba(34, 197, 94, 0.1);
          color: var(--success);
        }

        .activity-icon.new {
          background: rgba(59, 130, 246, 0.1);
          color: var(--blue-500);
        }

        .activity-icon.progress {
          background: rgba(255, 165, 0, 0.1);
          color: var(--warning);
        }

        .activity-content {
          flex: 1;
        }

        .activity-content h4 {
          color: var(--fg);
          margin-bottom: 4px;
          font-weight: 600;
        }

        .activity-content p {
          color: var(--muted);
          font-size: 0.875rem;
        }

        .activity-action {
          flex-shrink: 0;
        }

        .quick-actions h2 {
          color: var(--fg);
          margin-bottom: 24px;
          font-size: 1.5rem;
        }

        .actions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 20px;
        }

        .action-card {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 24px;
          text-decoration: none;
          transition: all 0.2s ease;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 12px;
        }

        .action-card:hover {
          border-color: var(--primary);
          transform: translateY(-2px);
          box-shadow: var(--shadow-md);
        }

        .action-card svg {
          color: var(--primary);
        }

        .action-card h3 {
          color: var(--fg);
          margin: 0;
          font-size: 1.125rem;
        }

        .action-card p {
          color: var(--muted);
          margin: 0;
          font-size: 0.875rem;
        }

        .content-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 32px;
          gap: 20px;
        }

        .content-header h2 {
          color: var(--fg);
          font-size: 1.75rem;
        }

        .content-header p {
          color: var(--muted);
          margin-top: 4px;
        }

        .content-actions {
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .search-box {
          position: relative;
          display: flex;
          align-items: center;
        }

        .search-box svg {
          position: absolute;
          left: 12px;
          color: var(--muted);
        }

        .search-box input {
          padding: 8px 12px 8px 40px;
          border: 1px solid var(--border);
          border-radius: 8px;
          background: var(--card);
          color: var(--fg);
          min-width: 200px;
        }

        .search-box input:focus {
          outline: none;
          border-color: var(--primary);
        }

        .jobs-list, .quotes-list {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .job-card, .quote-card {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: 24px;
          transition: all 0.2s ease;
        }

        .job-card:hover, .quote-card:hover {
          border-color: var(--primary);
          box-shadow: var(--shadow-md);
        }

        .job-header, .quote-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 16px;
          gap: 16px;
        }

        .job-title {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .job-title h3 {
          color: var(--fg);
          margin: 0;
          font-size: 1.25rem;
        }

        .status-badge {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 4px 8px;
          border-radius: 6px;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: capitalize;
        }

        .status-success {
          background: rgba(34, 197, 94, 0.1);
          color: var(--success);
        }

        .status-warning {
          background: rgba(255, 165, 0, 0.1);
          color: var(--warning);
        }

        .status-info {
          background: rgba(59, 130, 246, 0.1);
          color: var(--blue-500);
        }

        .status-neutral {
          background: rgba(107, 114, 128, 0.1);
          color: var(--muted);
        }

        .job-budget, .quote-amount {
          color: var(--primary);
          font-weight: 700;
          font-size: 1.125rem;
          flex-shrink: 0;
        }

        .job-description, .quote-description {
          color: var(--muted);
          line-height: 1.5;
          margin-bottom: 16px;
        }

        .job-meta {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 16px;
        }

        .job-meta span {
          display: flex;
          align-items: center;
          gap: 4px;
          color: var(--muted);
          font-size: 0.875rem;
        }

        .job-trader, .quote-trader {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px;
          background: rgba(255, 215, 0, 0.05);
          border: 1px solid rgba(255, 215, 0, 0.1);
          border-radius: 8px;
          margin-bottom: 16px;
        }

        .trader-info {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .trader-info strong {
          color: var(--fg);
        }

        .trader-rating {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .trader-rating .filled {
          color: #fbbf24;
        }

        .trader-rating span {
          color: var(--muted);
          font-size: 0.875rem;
        }

        .quote-timeframe {
          display: flex;
          align-items: center;
          gap: 4px;
          color: var(--muted);
          font-size: 0.875rem;
        }

        .job-actions, .quote-actions {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .btn-primary, .btn-ghost, .btn-primary-small {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 20px;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          border: none;
          text-decoration: none;
        }

        .btn-primary {
          background: var(--primary);
          color: var(--bg);
        }

        .btn-primary:hover {
          background: var(--primary-hover);
          transform: translateY(-1px);
        }

        .btn-primary-small {
          background: var(--primary);
          color: var(--bg);
          padding: 8px 16px;
          font-size: 0.875rem;
        }

        .btn-primary-small:hover {
          background: var(--primary-hover);
        }

        .btn-ghost {
          background: transparent;
          color: var(--muted);
          border: 1px solid var(--border);
        }

        .btn-ghost:hover {
          color: var(--fg);
          border-color: var(--primary);
          background: rgba(255, 215, 0, 0.05);
        }

        @media (max-width: 768px) {
          .dashboard-content {
            padding: 20px 16px;
          }

          .header-content {
            flex-direction: column;
            align-items: stretch;
            gap: 16px;
          }

          .header-info {
            text-align: center;
          }

          .header-info h1 {
            font-size: 1.5rem;
          }

          .dashboard-nav {
            padding: 0 16px;
          }

          .content-header {
            flex-direction: column;
            align-items: stretch;
          }

          .content-actions {
            justify-content: stretch;
          }

          .search-box input {
            min-width: auto;
            flex: 1;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .actions-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

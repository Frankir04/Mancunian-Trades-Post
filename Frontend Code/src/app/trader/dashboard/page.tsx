'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  TrendingUp,
  Star,
  Users,
  FileText,
  DollarSign,
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle,
  Eye,
  MessageCircle,
  Settings,
  Zap,
  Award,
  Target,
  BarChart3,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Download,
  Mail,
  Phone,
  MapPin
} from 'lucide-react';

interface DashboardStats {
  totalLeads: number;
  activeQuotes: number;
  monthlyRevenue: number;
  conversionRate: number;
  averageRating: number;
  completedJobs: number;
}

interface RecentLead {
  id: string;
  customerName: string;
  projectTitle: string;
  location: string;
  budget: string;
  urgency: 'Low' | 'Medium' | 'High';
  qualityScore: number;
  postedAt: string;
  status: 'new' | 'viewed' | 'quoted' | 'won' | 'lost';
}

interface Quote {
  id: string;
  customerName: string;
  projectTitle: string;
  amount: number;
  status: 'draft' | 'sent' | 'viewed' | 'accepted' | 'declined';
  sentAt: string;
}

interface Notification {
  id: string;
  type: 'lead' | 'quote' | 'payment' | 'system';
  title: string;
  message: string;
  time: string;
  read: boolean;
}

export default function TraderDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalLeads: 0,
    activeQuotes: 0,
    monthlyRevenue: 0,
    conversionRate: 0,
    averageRating: 0,
    completedJobs: 0
  });

  const [recentLeads, setRecentLeads] = useState<RecentLead[]>([]);
  const [activeQuotes, setActiveQuotes] = useState<Quote[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate API calls
    setTimeout(() => {
      setStats({
        totalLeads: 34,
        activeQuotes: 12,
        monthlyRevenue: 18450,
        conversionRate: 68.5,
        averageRating: 4.8,
        completedJobs: 47
      });

      setRecentLeads([
        {
          id: '1',
          customerName: 'Sarah Johnson',
          projectTitle: 'Bathroom Renovation',
          location: 'Didsbury, Manchester',
          budget: '£3,000 - £5,000',
          urgency: 'Medium',
          qualityScore: 95,
          postedAt: '2 hours ago',
          status: 'new'
        },
        {
          id: '2',
          customerName: 'Mike Peters',
          projectTitle: 'Kitchen Electrical Work',
          location: 'Chorlton, Manchester',
          budget: '£800 - £1,200',
          urgency: 'High',
          qualityScore: 72,
          postedAt: '4 hours ago',
          status: 'viewed'
        },
        {
          id: '3',
          customerName: 'Emma Wilson',
          projectTitle: 'Boiler Installation',
          location: 'Withington, Manchester',
          budget: '£2,500 - £4,000',
          urgency: 'Low',
          qualityScore: 88,
          postedAt: '1 day ago',
          status: 'quoted'
        }
      ]);

      setActiveQuotes([
        {
          id: 'q1',
          customerName: 'David Thompson',
          projectTitle: 'Kitchen Renovation',
          amount: 4500,
          status: 'sent',
          sentAt: '2 days ago'
        },
        {
          id: 'q2',
          customerName: 'Lisa Brown',
          projectTitle: 'Bathroom Upgrade',
          amount: 2800,
          status: 'viewed',
          sentAt: '5 days ago'
        }
      ]);

      setNotifications([
        {
          id: 'n1',
          type: 'lead',
          title: 'New High-Quality Lead',
          message: 'A new lead matching your criteria has been posted in your area.',
          time: '10 minutes ago',
          read: false
        },
        {
          id: 'n2',
          type: 'quote',
          title: 'Quote Viewed',
          message: 'David Thompson has viewed your quote for Kitchen Renovation.',
          time: '2 hours ago',
          read: false
        },
        {
          id: 'n3',
          type: 'payment',
          title: 'Payment Received',
          message: 'Your subscription has been renewed for Professional Plan.',
          time: '1 day ago',
          read: true
        }
      ]);

      setLoading(false);
    }, 1000);
  }, []);

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'High': return 'var(--error)';
      case 'Medium': return 'var(--warning)';
      case 'Low': return 'var(--success)';
      default: return 'var(--muted)';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'var(--success)';
      case 'viewed': return 'var(--warning)';
      case 'quoted': return 'var(--primary)';
      case 'sent': return 'var(--primary)';
      case 'accepted': return 'var(--success)';
      case 'won': return 'var(--success)';
      case 'declined': return 'var(--error)';
      case 'lost': return 'var(--error)';
      default: return 'var(--muted)';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: 'GBP'
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="trader-dashboard">
      <div className="container">
        {/* Dashboard Header */}
        <div className="dashboard-header">
          <div className="header-content">
            <h1>Welcome back, John!</h1>
            <p>Here's what's happening with your business today</p>
          </div>
          
          <div className="header-actions">
            <button className="notification-btn">
              <MessageCircle size={20} />
              <span className="notification-count">
                {notifications.filter(n => !n.read).length}
              </span>
            </button>
            
            <Link href="/trader/settings" className="settings-btn">
              <Settings size={20} />
            </Link>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="stats-grid">
          <div className="stat-card primary">
            <div className="stat-icon">
              <Users size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.totalLeads}</div>
              <div className="stat-label">Total Leads</div>
              <div className="stat-change positive">
                <ArrowUpRight size={14} />
                +12% this month
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <FileText size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.activeQuotes}</div>
              <div className="stat-label">Active Quotes</div>
              <div className="stat-change positive">
                <ArrowUpRight size={14} />
                +3 this week
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <DollarSign size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{formatCurrency(stats.monthlyRevenue)}</div>
              <div className="stat-label">Monthly Revenue</div>
              <div className="stat-change positive">
                <ArrowUpRight size={14} />
                +24% vs last month
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <Target size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.conversionRate}%</div>
              <div className="stat-label">Conversion Rate</div>
              <div className="stat-change positive">
                <ArrowUpRight size={14} />
                +5.2% improvement
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <Star size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.averageRating.toFixed(1)}</div>
              <div className="stat-label">Average Rating</div>
              <div className="stat-change">
                ⭐ Based on {stats.completedJobs} jobs
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <Award size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.completedJobs}</div>
              <div className="stat-label">Completed Jobs</div>
              <div className="stat-change positive">
                <ArrowUpRight size={14} />
                5 this month
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="dashboard-content">
          {/* Quick Actions */}
          <div className="quick-actions">
            <h2>Quick Actions</h2>
            <div className="actions-grid">
              <Link href="/trader/quote-builder" className="action-card">
                <div className="action-icon">
                  <FileText size={24} />
                </div>
                <div className="action-content">
                  <h3>Create Quote</h3>
                  <p>Build professional quotes with templates</p>
                </div>
                <div className="action-arrow">
                  <ArrowUpRight size={20} />
                </div>
              </Link>

              <Link href="/trader/lead-quality" className="action-card">
                <div className="action-icon">
                  <Target size={24} />
                </div>
                <div className="action-content">
                  <h3>View Leads</h3>
                  <p>Browse and analyze quality leads</p>
                </div>
                <div className="action-arrow">
                  <ArrowUpRight size={20} />
                </div>
              </Link>

              <Link href="/trader/payments" className="action-card">
                <div className="action-icon">
                  <DollarSign size={24} />
                </div>
                <div className="action-content">
                  <h3>Manage Billing</h3>
                  <p>View invoices and subscription</p>
                </div>
                <div className="action-arrow">
                  <ArrowUpRight size={20} />
                </div>
              </Link>
            </div>
          </div>

          {/* Recent Leads */}
          <div className="recent-leads">
            <div className="section-header">
              <h2>Recent Leads</h2>
              <Link href="/trader/lead-quality" className="view-all">
                View All <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="leads-list">
              {recentLeads.map((lead) => (
                <div key={lead.id} className="lead-card">
                  <div className="lead-header">
                    <div className="lead-title">
                      <h4>{lead.projectTitle}</h4>
                      <span className="customer-name">{lead.customerName}</span>
                    </div>
                    <div className="lead-badges">
                      <span 
                        className="urgency-badge"
                        style={{ backgroundColor: getUrgencyColor(lead.urgency) }}
                      >
                        {lead.urgency}
                      </span>
                      <span 
                        className="status-badge"
                        style={{ color: getStatusColor(lead.status) }}
                      >
                        {lead.status}
                      </span>
                    </div>
                  </div>

                  <div className="lead-details">
                    <div className="detail-item">
                      <MapPin size={14} />
                      <span>{lead.location}</span>
                    </div>
                    <div className="detail-item">
                      <DollarSign size={14} />
                      <span>{lead.budget}</span>
                    </div>
                    <div className="detail-item">
                      <Clock size={14} />
                      <span>{lead.postedAt}</span>
                    </div>
                  </div>

                  <div className="lead-score">
                    <div className="score-label">Quality Score</div>
                    <div className="score-value">{lead.qualityScore}/100</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Active Quotes */}
          <div className="active-quotes">
            <div className="section-header">
              <h2>Active Quotes</h2>
              <Link href="/trader/quote-builder" className="view-all">
                Create New <Plus size={16} />
              </Link>
            </div>

            <div className="quotes-list">
              {activeQuotes.map((quote) => (
                <div key={quote.id} className="quote-card">
                  <div className="quote-info">
                    <h4>{quote.projectTitle}</h4>
                    <span className="customer-name">{quote.customerName}</span>
                  </div>
                  
                  <div className="quote-amount">
                    {formatCurrency(quote.amount)}
                  </div>
                  
                  <div className="quote-status">
                    <span 
                      className="status-indicator"
                      style={{ backgroundColor: getStatusColor(quote.status) }}
                    ></span>
                    <span className="status-text">{quote.status}</span>
                  </div>
                  
                  <div className="quote-meta">
                    <Clock size={12} />
                    <span>Sent {quote.sentAt}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Notifications */}
          <div className="notifications-panel">
            <div className="section-header">
              <h2>Recent Activity</h2>
              <button className="mark-all-read">Mark all read</button>
            </div>

            <div className="notifications-list">
              {notifications.slice(0, 5).map((notification) => (
                <div key={notification.id} className={`notification-item ${notification.read ? 'read' : 'unread'}`}>
                  <div className="notification-icon">
                    {notification.type === 'lead' && <Users size={16} />}
                    {notification.type === 'quote' && <FileText size={16} />}
                    {notification.type === 'payment' && <DollarSign size={16} />}
                    {notification.type === 'system' && <Settings size={16} />}
                  </div>
                  
                  <div className="notification-content">
                    <div className="notification-title">{notification.title}</div>
                    <div className="notification-message">{notification.message}</div>
                    <div className="notification-time">{notification.time}</div>
                  </div>

                  {!notification.read && (
                    <div className="unread-indicator"></div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .trader-dashboard {
          min-height: 100vh;
          background: var(--bg);
          padding: 20px 0;
        }

        .dashboard-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 50vh;
          gap: 16px;
        }

        .loading-spinner {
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

        .container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 0 20px;
        }

        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 32px;
        }

        .header-content h1 {
          color: var(--fg);
          margin-bottom: 8px;
          font-size: 2rem;
        }

        .header-content p {
          color: var(--muted);
          font-size: 1.125rem;
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .notification-btn,
        .settings-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 44px;
          height: 44px;
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 8px;
          color: var(--muted);
          text-decoration: none;
          cursor: pointer;
          transition: all 0.2s ease;
          position: relative;
        }

        .notification-btn:hover,
        .settings-btn:hover {
          color: var(--fg);
          border-color: var(--primary);
        }

        .notification-count {
          position: absolute;
          top: -6px;
          right: -6px;
          background: var(--error);
          color: white;
          font-size: 0.75rem;
          font-weight: 600;
          padding: 2px 6px;
          border-radius: 10px;
          min-width: 18px;
          text-align: center;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          margin-bottom: 40px;
        }

        .stat-card {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 24px;
          display: flex;
          align-items: flex-start;
          gap: 16px;
          transition: all 0.2s ease;
        }

        .stat-card:hover {
          border-color: var(--primary);
          transform: translateY(-2px);
        }

        .stat-card.primary {
          background: rgba(255, 215, 0, 0.05);
          border-color: rgba(255, 215, 0, 0.3);
        }

        .stat-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 48px;
          height: 48px;
          background: rgba(255, 215, 0, 0.1);
          border-radius: 8px;
          color: var(--primary);
          flex-shrink: 0;
        }

        .stat-content {
          flex: 1;
        }

        .stat-value {
          font-size: 1.75rem;
          font-weight: 700;
          color: var(--fg);
          line-height: 1.2;
        }

        .stat-label {
          color: var(--muted);
          font-size: 0.875rem;
          margin-bottom: 4px;
        }

        .stat-change {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 0.75rem;
          font-weight: 500;
        }

        .stat-change.positive {
          color: var(--success);
        }

        .stat-change.negative {
          color: var(--error);
        }

        .dashboard-content {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 32px;
        }

        .quick-actions h2,
        .recent-leads h2,
        .active-quotes h2,
        .notifications-panel h2 {
          color: var(--fg);
          margin-bottom: 20px;
        }

        .actions-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 16px;
          margin-bottom: 32px;
        }

        .action-card {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 16px;
          text-decoration: none;
          color: var(--fg);
          transition: all 0.2s ease;
        }

        .action-card:hover {
          border-color: var(--primary);
          transform: translateY(-2px);
          text-decoration: none;
          color: var(--fg);
        }

        .action-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 48px;
          height: 48px;
          background: rgba(255, 215, 0, 0.1);
          border-radius: 8px;
          color: var(--primary);
          flex-shrink: 0;
        }

        .action-content {
          flex: 1;
        }

        .action-content h3 {
          color: var(--fg);
          margin-bottom: 4px;
          font-size: 1rem;
        }

        .action-content p {
          color: var(--muted);
          font-size: 0.875rem;
          margin: 0;
        }

        .action-arrow {
          color: var(--muted);
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .view-all,
        .mark-all-read {
          display: flex;
          align-items: center;
          gap: 4px;
          color: var(--primary);
          text-decoration: none;
          font-size: 0.875rem;
          font-weight: 500;
          background: none;
          border: none;
          cursor: pointer;
        }

        .view-all:hover,
        .mark-all-read:hover {
          color: var(--primary-hover);
          text-decoration: none;
        }

        .leads-list,
        .quotes-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .lead-card {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 20px;
        }

        .lead-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 12px;
        }

        .lead-title h4 {
          color: var(--fg);
          margin-bottom: 4px;
          font-size: 1rem;
        }

        .customer-name {
          color: var(--muted);
          font-size: 0.875rem;
        }

        .lead-badges {
          display: flex;
          gap: 8px;
        }

        .urgency-badge {
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 600;
          color: white;
        }

        .status-badge {
          padding: 4px 8px;
          background: rgba(255, 215, 0, 0.1);
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: capitalize;
        }

        .lead-details {
          display: flex;
          flex-wrap: wrap;
          gap: 16px;
          margin-bottom: 12px;
        }

        .detail-item {
          display: flex;
          align-items: center;
          gap: 4px;
          color: var(--muted);
          font-size: 0.875rem;
        }

        .lead-score {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 12px;
          border-top: 1px solid var(--border);
        }

        .score-label {
          color: var(--muted);
          font-size: 0.875rem;
        }

        .score-value {
          color: var(--primary);
          font-weight: 600;
        }

        .quote-card {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 16px;
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 12px;
        }

        .quote-info h4 {
          color: var(--fg);
          margin-bottom: 4px;
          font-size: 0.875rem;
        }

        .quote-amount {
          font-size: 1.125rem;
          font-weight: 600;
          color: var(--primary);
          grid-row: 1;
          text-align: right;
        }

        .quote-status {
          display: flex;
          align-items: center;
          gap: 6px;
          grid-column: 1 / -1;
        }

        .status-indicator {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .status-text {
          font-size: 0.875rem;
          color: var(--muted);
          text-transform: capitalize;
        }

        .quote-meta {
          display: flex;
          align-items: center;
          gap: 4px;
          color: var(--muted);
          font-size: 0.75rem;
          grid-column: 1 / -1;
        }

        .notifications-list {
          display: flex;
          flex-direction: column;
        }

        .notification-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 16px;
          border-bottom: 1px solid var(--border);
          position: relative;
        }

        .notification-item:last-child {
          border-bottom: none;
        }

        .notification-item.unread {
          background: rgba(255, 215, 0, 0.02);
        }

        .notification-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          background: rgba(255, 215, 0, 0.1);
          border-radius: 6px;
          color: var(--primary);
          flex-shrink: 0;
        }

        .notification-content {
          flex: 1;
        }

        .notification-title {
          font-weight: 600;
          color: var(--fg);
          font-size: 0.875rem;
          margin-bottom: 4px;
        }

        .notification-message {
          color: var(--muted);
          font-size: 0.875rem;
          line-height: 1.4;
          margin-bottom: 4px;
        }

        .notification-time {
          color: var(--muted);
          font-size: 0.75rem;
        }

        .unread-indicator {
          position: absolute;
          top: 20px;
          right: 16px;
          width: 8px;
          height: 8px;
          background: var(--primary);
          border-radius: 50%;
        }

        @media (max-width: 1200px) {
          .dashboard-content {
            grid-template-columns: 1fr;
            gap: 32px;
          }
        }

        @media (max-width: 768px) {
          .dashboard-header {
            flex-direction: column;
            gap: 16px;
            align-items: stretch;
          }

          .header-content h1 {
            font-size: 1.5rem;
          }

          .stats-grid {
            grid-template-columns: 1fr 1fr;
          }

          .stat-card {
            padding: 16px;
            flex-direction: column;
            text-align: center;
            gap: 12px;
          }

          .lead-details {
            flex-direction: column;
            gap: 8px;
          }

          .quote-card {
            grid-template-columns: 1fr;
            text-align: left;
          }

          .quote-amount {
            text-align: left;
          }
        }

        @media (max-width: 480px) {
          .stats-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
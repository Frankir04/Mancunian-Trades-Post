'use client';

import { useState, useEffect } from 'react';
import { 
  Shield, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  Star,
  Phone,
  Mail,
  MapPin,
  Clock,
  PoundSterling,
  User,
  FileText,
  TrendingUp
} from 'lucide-react';

interface Lead {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  location: string;
  postcode: string;
  projectTitle: string;
  projectDescription: string;
  budget: string;
  urgency: 'Low' | 'Medium' | 'High';
  postedAt: string;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  qualityScore: number;
  verificationChecks: {
    phoneVerified: boolean;
    emailVerified: boolean;
    budgetConfirmed: boolean;
    locationVerified: boolean;
    previousHistory: boolean;
    identityConfirmed: boolean;
  };
  riskFactors: string[];
  customerProfile: {
    previousJobs: number;
    averageRating: number;
    paymentHistory: 'excellent' | 'good' | 'poor' | 'unknown';
    accountAge: number;
  };
}

interface QualityMetrics {
  totalLeads: number;
  verifiedLeads: number;
  averageScore: number;
  conversionRate: number;
  qualityTrend: 'up' | 'down' | 'stable';
}

export default function LeadQuality() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'verified' | 'pending' | 'rejected'>('all');
  const [sortBy, setSortBy] = useState<'score' | 'date' | 'budget'>('score');
  const [loading, setLoading] = useState(true);

  const [metrics, setMetrics] = useState<QualityMetrics>({
    totalLeads: 0,
    verifiedLeads: 0,
    averageScore: 0,
    conversionRate: 0,
    qualityTrend: 'stable'
  });

  // Mock data for demonstration
  useEffect(() => {
    setTimeout(() => {
      const mockLeads: Lead[] = [
        {
          id: '1',
          customerName: 'Sarah Johnson',
          customerEmail: 'sarah.johnson@gmail.com',
          customerPhone: '+44 7123 456789',
          location: 'Didsbury, Manchester',
          postcode: 'M20 2RN',
          projectTitle: 'Bathroom Renovation',
          projectDescription: 'Complete bathroom renovation including new suite, tiling, and electrical work.',
          budget: '£3,000 - £5,000',
          urgency: 'Medium',
          postedAt: '2 hours ago',
          verificationStatus: 'verified',
          qualityScore: 95,
          verificationChecks: {
            phoneVerified: true,
            emailVerified: true,
            budgetConfirmed: true,
            locationVerified: true,
            previousHistory: true,
            identityConfirmed: true
          },
          riskFactors: [],
          customerProfile: {
            previousJobs: 3,
            averageRating: 4.8,
            paymentHistory: 'excellent',
            accountAge: 18
          }
        },
        {
          id: '2',
          customerName: 'Mike Peters',
          customerEmail: 'mike.p@hotmail.com',
          customerPhone: '+44 7234 567890',
          location: 'Chorlton, Manchester',
          postcode: 'M21 9PQ',
          projectTitle: 'Kitchen Electrical Work',
          projectDescription: 'Need new electrical sockets installed in kitchen.',
          budget: '£800 - £1,200',
          urgency: 'High',
          postedAt: '4 hours ago',
          verificationStatus: 'pending',
          qualityScore: 72,
          verificationChecks: {
            phoneVerified: true,
            emailVerified: true,
            budgetConfirmed: false,
            locationVerified: true,
            previousHistory: false,
            identityConfirmed: false
          },
          riskFactors: ['New customer', 'Budget not confirmed'],
          customerProfile: {
            previousJobs: 0,
            averageRating: 0,
            paymentHistory: 'unknown',
            accountAge: 2
          }
        },
        {
          id: '3',
          customerName: 'Emma Wilson',
          customerEmail: 'e.wilson@example.com',
          customerPhone: '+44 7345 678901',
          location: 'Withington, Manchester',
          postcode: 'M20 4TH',
          projectTitle: 'Boiler Service',
          projectDescription: 'Annual boiler service required.',
          budget: '£150 - £300',
          urgency: 'Low',
          postedAt: '1 day ago',
          verificationStatus: 'rejected',
          qualityScore: 42,
          verificationChecks: {
            phoneVerified: false,
            emailVerified: true,
            budgetConfirmed: false,
            locationVerified: false,
            previousHistory: false,
            identityConfirmed: false
          },
          riskFactors: ['Phone not verified', 'Location mismatch', 'Suspiciously low budget'],
          customerProfile: {
            previousJobs: 0,
            averageRating: 0,
            paymentHistory: 'unknown',
            accountAge: 0
          }
        }
      ];

      setLeads(mockLeads);
      setMetrics({
        totalLeads: mockLeads.length,
        verifiedLeads: mockLeads.filter(l => l.verificationStatus === 'verified').length,
        averageScore: mockLeads.reduce((sum, lead) => sum + lead.qualityScore, 0) / mockLeads.length,
        conversionRate: 78.5,
        qualityTrend: 'up'
      });
      setLoading(false);
    }, 1000);
  }, []);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'var(--success)';
    if (score >= 60) return 'var(--warning)';
    return 'var(--error)';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified': return <CheckCircle size={20} style={{ color: 'var(--success)' }} />;
      case 'pending': return <AlertTriangle size={20} style={{ color: 'var(--warning)' }} />;
      case 'rejected': return <XCircle size={20} style={{ color: 'var(--error)' }} />;
      default: return null;
    }
  };

  const filteredLeads = leads.filter(lead => {
    if (filterStatus === 'all') return true;
    return lead.verificationStatus === filterStatus;
  });

  const sortedLeads = [...filteredLeads].sort((a, b) => {
    switch (sortBy) {
      case 'score': return b.qualityScore - a.qualityScore;
      case 'date': return new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime();
      case 'budget': 
        const budgetA = parseInt(a.budget.match(/\d+/)?.[0] || '0');
        const budgetB = parseInt(b.budget.match(/\d+/)?.[0] || '0');
        return budgetB - budgetA;
      default: return 0;
    }
  });

  if (loading) {
    return (
      <div className="lead-quality-page loading">
        <div className="loading-spinner"></div>
        <p>Analyzing lead quality...</p>
      </div>
    );
  }

  return (
    <div className="lead-quality-page">
      <div className="container">
        {/* Header */}
        <div className="header">
          <div className="header-content">
            <h1>Lead Quality Dashboard</h1>
            <p>AI-powered lead verification and quality scoring system</p>
          </div>
          
          <div className="quality-badge">
            <Shield size={24} />
            <span>Quality Guaranteed</span>
          </div>
        </div>

        {/* Quality Metrics */}
        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-icon">
              <FileText size={24} />
            </div>
            <div className="metric-content">
              <div className="metric-value">{metrics.totalLeads}</div>
              <div className="metric-label">Total Leads</div>
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-icon verified">
              <CheckCircle size={24} />
            </div>
            <div className="metric-content">
              <div className="metric-value">{metrics.verifiedLeads}</div>
              <div className="metric-label">Verified Leads</div>
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-icon">
              <Star size={24} />
            </div>
            <div className="metric-content">
              <div className="metric-value">{metrics.averageScore.toFixed(1)}</div>
              <div className="metric-label">Avg Quality Score</div>
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-icon success">
              <TrendingUp size={24} />
            </div>
            <div className="metric-content">
              <div className="metric-value">{metrics.conversionRate}%</div>
              <div className="metric-label">Conversion Rate</div>
            </div>
          </div>
        </div>

        {/* Filters and Controls */}
        <div className="controls">
          <div className="filters">
            <select 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="filter-select"
            >
              <option value="all">All Leads</option>
              <option value="verified">Verified Only</option>
              <option value="pending">Pending Review</option>
              <option value="rejected">Rejected</option>
            </select>

            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value as any)}
              className="filter-select"
            >
              <option value="score">Sort by Quality Score</option>
              <option value="date">Sort by Date</option>
              <option value="budget">Sort by Budget</option>
            </select>
          </div>

          <div className="quality-info">
            <div className="info-item">
              <div className="info-color high"></div>
              <span>High Quality (80+)</span>
            </div>
            <div className="info-item">
              <div className="info-color medium"></div>
              <span>Medium Quality (60-79)</span>
            </div>
            <div className="info-item">
              <div className="info-color low"></div>
              <span>Low Quality (&lt;60)</span>
            </div>
          </div>
        </div>

        {/* Leads Grid */}
        <div className="content-grid">
          <div className="leads-section">
            <h2>Lead Quality Analysis</h2>
            
            <div className="leads-list">
              {sortedLeads.map((lead) => (
                <div 
                  key={lead.id} 
                  className={`lead-card ${selectedLead?.id === lead.id ? 'selected' : ''}`}
                  onClick={() => setSelectedLead(lead)}
                >
                  <div className="lead-header">
                    <div className="lead-title">
                      <h3>{lead.projectTitle}</h3>
                      <div className="lead-status">
                        {getStatusIcon(lead.verificationStatus)}
                        <span className={`status-text ${lead.verificationStatus}`}>
                          {lead.verificationStatus.charAt(0).toUpperCase() + lead.verificationStatus.slice(1)}
                        </span>
                      </div>
                    </div>
                    
                    <div className="quality-score">
                      <div 
                        className="score-circle"
                        style={{ '--score-color': getScoreColor(lead.qualityScore) } as any}
                      >
                        {lead.qualityScore}
                      </div>
                    </div>
                  </div>

                  <div className="lead-details">
                    <div className="detail-row">
                      <User size={16} />
                      <span>{lead.customerName}</span>
                    </div>
                    <div className="detail-row">
                      <MapPin size={16} />
                      <span>{lead.location}</span>
                    </div>
                    <div className="detail-row">
                      <PoundSterling size={16} />
                      <span>{lead.budget}</span>
                    </div>
                    <div className="detail-row">
                      <Clock size={16} />
                      <span>{lead.postedAt}</span>
                    </div>
                  </div>

                  {lead.riskFactors.length > 0 && (
                    <div className="risk-factors">
                      <AlertTriangle size={14} />
                      <span>{lead.riskFactors.length} risk factor{lead.riskFactors.length > 1 ? 's' : ''}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Lead Detail Panel */}
          {selectedLead && (
            <div className="detail-panel">
              <div className="panel-header">
                <h3>Lead Analysis</h3>
                <button 
                  className="close-btn"
                  onClick={() => setSelectedLead(null)}
                >
                  ×
                </button>
              </div>

              <div className="panel-content">
                {/* Quality Score Breakdown */}
                <div className="score-breakdown">
                  <h4>Quality Score: {selectedLead.qualityScore}/100</h4>
                  <div className="score-bar">
                    <div 
                      className="score-fill"
                      style={{ 
                        width: `${selectedLead.qualityScore}%`,
                        backgroundColor: getScoreColor(selectedLead.qualityScore)
                      }}
                    ></div>
                  </div>
                </div>

                {/* Verification Checks */}
                <div className="verification-section">
                  <h4>Verification Status</h4>
                  <div className="checks-grid">
                    <div className={`check-item ${selectedLead.verificationChecks.phoneVerified ? 'verified' : 'pending'}`}>
                      <Phone size={16} />
                      <span>Phone Verified</span>
                      {selectedLead.verificationChecks.phoneVerified ? <CheckCircle size={16} /> : <XCircle size={16} />}
                    </div>
                    
                    <div className={`check-item ${selectedLead.verificationChecks.emailVerified ? 'verified' : 'pending'}`}>
                      <Mail size={16} />
                      <span>Email Verified</span>
                      {selectedLead.verificationChecks.emailVerified ? <CheckCircle size={16} /> : <XCircle size={16} />}
                    </div>
                    
                    <div className={`check-item ${selectedLead.verificationChecks.budgetConfirmed ? 'verified' : 'pending'}`}>
                      <PoundSterling size={16} />
                      <span>Budget Confirmed</span>
                      {selectedLead.verificationChecks.budgetConfirmed ? <CheckCircle size={16} /> : <XCircle size={16} />}
                    </div>
                    
                    <div className={`check-item ${selectedLead.verificationChecks.locationVerified ? 'verified' : 'pending'}`}>
                      <MapPin size={16} />
                      <span>Location Verified</span>
                      {selectedLead.verificationChecks.locationVerified ? <CheckCircle size={16} /> : <XCircle size={16} />}
                    </div>
                    
                    <div className={`check-item ${selectedLead.verificationChecks.identityConfirmed ? 'verified' : 'pending'}`}>
                      <Shield size={16} />
                      <span>Identity Confirmed</span>
                      {selectedLead.verificationChecks.identityConfirmed ? <CheckCircle size={16} /> : <XCircle size={16} />}
                    </div>
                    
                    <div className={`check-item ${selectedLead.verificationChecks.previousHistory ? 'verified' : 'pending'}`}>
                      <FileText size={16} />
                      <span>History Check</span>
                      {selectedLead.verificationChecks.previousHistory ? <CheckCircle size={16} /> : <XCircle size={16} />}
                    </div>
                  </div>
                </div>

                {/* Customer Profile */}
                <div className="profile-section">
                  <h4>Customer Profile</h4>
                  <div className="profile-grid">
                    <div className="profile-item">
                      <span className="profile-label">Previous Jobs:</span>
                      <span className="profile-value">{selectedLead.customerProfile.previousJobs}</span>
                    </div>
                    <div className="profile-item">
                      <span className="profile-label">Average Rating:</span>
                      <span className="profile-value">
                        {selectedLead.customerProfile.averageRating > 0 ? (
                          <>
                            {selectedLead.customerProfile.averageRating.toFixed(1)} ⭐
                          </>
                        ) : (
                          'No ratings yet'
                        )}
                      </span>
                    </div>
                    <div className="profile-item">
                      <span className="profile-label">Payment History:</span>
                      <span className={`profile-value payment-${selectedLead.customerProfile.paymentHistory}`}>
                        {selectedLead.customerProfile.paymentHistory.charAt(0).toUpperCase() + 
                         selectedLead.customerProfile.paymentHistory.slice(1)}
                      </span>
                    </div>
                    <div className="profile-item">
                      <span className="profile-label">Account Age:</span>
                      <span className="profile-value">
                        {selectedLead.customerProfile.accountAge} months
                      </span>
                    </div>
                  </div>
                </div>

                {/* Risk Factors */}
                {selectedLead.riskFactors.length > 0 && (
                  <div className="risk-section">
                    <h4>Risk Factors</h4>
                    <div className="risk-list">
                      {selectedLead.riskFactors.map((risk, index) => (
                        <div key={index} className="risk-item">
                          <AlertTriangle size={16} />
                          <span>{risk}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Project Details */}
                <div className="project-section">
                  <h4>Project Details</h4>
                  <p className="project-description">{selectedLead.projectDescription}</p>
                  
                  <div className="project-meta">
                    <div className="meta-item">
                      <strong>Budget:</strong> {selectedLead.budget}
                    </div>
                    <div className="meta-item">
                      <strong>Urgency:</strong> {selectedLead.urgency}
                    </div>
                    <div className="meta-item">
                      <strong>Location:</strong> {selectedLead.location}, {selectedLead.postcode}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .lead-quality-page {
          min-height: 100vh;
          background: var(--bg);
          padding: 20px 0;
        }

        .lead-quality-page.loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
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

        .quality-badge {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 20px;
          background: rgba(50, 205, 50, 0.1);
          border: 2px solid rgba(50, 205, 50, 0.3);
          border-radius: 8px;
          color: var(--success);
          font-weight: 600;
        }

        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          margin-bottom: 32px;
        }

        .metric-card {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .metric-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 48px;
          height: 48px;
          background: rgba(255, 215, 0, 0.1);
          border-radius: 8px;
          color: var(--primary);
        }

        .metric-icon.verified {
          background: rgba(50, 205, 50, 0.1);
          color: var(--success);
        }

        .metric-icon.success {
          background: rgba(50, 205, 50, 0.1);
          color: var(--success);
        }

        .metric-value {
          font-size: 1.75rem;
          font-weight: 700;
          color: var(--fg);
        }

        .metric-label {
          color: var(--muted);
          font-size: 0.875rem;
        }

        .controls {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          gap: 20px;
        }

        .filters {
          display: flex;
          gap: 12px;
        }

        .filter-select {
          padding: 8px 16px;
          background: var(--card);
          color: var(--fg);
          border: 2px solid var(--border);
          border-radius: 6px;
          cursor: pointer;
        }

        .filter-select:focus {
          outline: none;
          border-color: var(--primary);
        }

        .quality-info {
          display: flex;
          gap: 16px;
          align-items: center;
        }

        .info-item {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.875rem;
          color: var(--muted);
        }

        .info-color {
          width: 12px;
          height: 12px;
          border-radius: 2px;
        }

        .info-color.high {
          background: var(--success);
        }

        .info-color.medium {
          background: var(--warning);
        }

        .info-color.low {
          background: var(--error);
        }

        .content-grid {
          display: grid;
          grid-template-columns: 1fr 400px;
          gap: 32px;
        }

        .leads-section h2 {
          color: var(--fg);
          margin-bottom: 20px;
        }

        .leads-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .lead-card {
          background: var(--card);
          border: 2px solid var(--border);
          border-radius: 12px;
          padding: 20px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .lead-card:hover {
          border-color: var(--primary);
        }

        .lead-card.selected {
          border-color: var(--primary);
          background: rgba(255, 215, 0, 0.02);
        }

        .lead-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 16px;
        }

        .lead-title h3 {
          color: var(--fg);
          margin-bottom: 8px;
        }

        .lead-status {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .status-text {
          font-size: 0.875rem;
          font-weight: 600;
          text-transform: capitalize;
        }

        .status-text.verified {
          color: var(--success);
        }

        .status-text.pending {
          color: var(--warning);
        }

        .status-text.rejected {
          color: var(--error);
        }

        .quality-score {
          text-align: center;
        }

        .score-circle {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 48px;
          height: 48px;
          background: var(--score-color);
          color: white;
          border-radius: 50%;
          font-weight: 700;
          font-size: 1rem;
        }

        .lead-details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin-bottom: 12px;
        }

        .detail-row {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--muted);
          font-size: 0.875rem;
        }

        .detail-row svg {
          color: var(--muted);
          flex-shrink: 0;
        }

        .risk-factors {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 12px;
          background: rgba(220, 38, 127, 0.1);
          border: 1px solid rgba(220, 38, 127, 0.3);
          border-radius: 6px;
          color: var(--error);
          font-size: 0.875rem;
        }

        .detail-panel {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 12px;
          height: fit-content;
          position: sticky;
          top: 20px;
        }

        .panel-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 20px 0;
          margin-bottom: 20px;
        }

        .panel-header h3 {
          color: var(--fg);
        }

        .close-btn {
          background: none;
          border: none;
          color: var(--muted);
          font-size: 24px;
          cursor: pointer;
          padding: 0;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 4px;
        }

        .close-btn:hover {
          background: var(--border);
          color: var(--fg);
        }

        .panel-content {
          padding: 0 20px 20px;
          max-height: 70vh;
          overflow-y: auto;
        }

        .score-breakdown {
          margin-bottom: 24px;
        }

        .score-breakdown h4 {
          color: var(--fg);
          margin-bottom: 12px;
        }

        .score-bar {
          width: 100%;
          height: 12px;
          background: var(--border);
          border-radius: 6px;
          overflow: hidden;
        }

        .score-fill {
          height: 100%;
          transition: width 0.3s ease;
        }

        .verification-section,
        .profile-section,
        .risk-section,
        .project-section {
          margin-bottom: 24px;
          padding-bottom: 20px;
          border-bottom: 1px solid var(--border);
        }

        .verification-section:last-child,
        .profile-section:last-child,
        .risk-section:last-child,
        .project-section:last-child {
          border-bottom: none;
          padding-bottom: 0;
          margin-bottom: 0;
        }

        .verification-section h4,
        .profile-section h4,
        .risk-section h4,
        .project-section h4 {
          color: var(--fg);
          margin-bottom: 16px;
        }

        .checks-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .check-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          border-radius: 6px;
          font-size: 0.875rem;
        }

        .check-item.verified {
          background: rgba(50, 205, 50, 0.1);
          color: var(--success);
        }

        .check-item.pending {
          background: rgba(220, 38, 127, 0.1);
          color: var(--error);
        }

        .check-item svg:last-child {
          margin-left: auto;
        }

        .profile-grid {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .profile-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 0;
        }

        .profile-label {
          color: var(--muted);
          font-size: 0.875rem;
        }

        .profile-value {
          font-weight: 600;
          color: var(--fg);
        }

        .profile-value.payment-excellent {
          color: var(--success);
        }

        .profile-value.payment-good {
          color: var(--warning);
        }

        .profile-value.payment-poor {
          color: var(--error);
        }

        .profile-value.payment-unknown {
          color: var(--muted);
        }

        .risk-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .risk-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          background: rgba(220, 38, 127, 0.1);
          border: 1px solid rgba(220, 38, 127, 0.3);
          border-radius: 6px;
          color: var(--error);
          font-size: 0.875rem;
        }

        .project-description {
          color: var(--muted);
          line-height: 1.5;
          margin-bottom: 16px;
        }

        .project-meta {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .meta-item {
          font-size: 0.875rem;
          color: var(--muted);
        }

        .meta-item strong {
          color: var(--fg);
        }

        @media (max-width: 1200px) {
          .content-grid {
            grid-template-columns: 1fr;
          }
          
          .detail-panel {
            position: static;
          }
        }

        @media (max-width: 768px) {
          .header {
            flex-direction: column;
            gap: 16px;
            align-items: stretch;
          }

          .controls {
            flex-direction: column;
            gap: 16px;
            align-items: stretch;
          }

          .quality-info {
            justify-content: space-between;
          }

          .lead-details {
            grid-template-columns: 1fr;
          }

          .checks-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
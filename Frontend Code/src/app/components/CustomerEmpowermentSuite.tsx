'use client';

import { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, Shield, Star, CheckCircle2, TrendingUp, Users } from 'lucide-react';

// Real-time Job Tracker Component
export function JobTracker({ jobId }: { jobId?: string }) {
  const [status, setStatus] = useState('matching');
  const [matchedTraders, setMatchedTraders] = useState(0);
  const [estimatedCompletion, setEstimatedCompletion] = useState('2-4 hours');

  useEffect(() => {
    // Simulate real-time updates
    const interval = setInterval(() => {
      setMatchedTraders(prev => Math.min(prev + Math.floor(Math.random() * 2), 8));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const statusSteps = [
    { id: 'matching', label: 'Finding Perfect Matches', icon: Users, completed: true },
    { id: 'reviewing', label: 'Traders Reviewing', icon: Clock, completed: status !== 'matching' },
    { id: 'quoting', label: 'Receiving Quotes', icon: TrendingUp, completed: false },
    { id: 'selection', label: 'Ready for Selection', icon: CheckCircle2, completed: false }
  ];

  return (
    <div className="job-tracker-card">
      <div className="tracker-header">
        <h3>🎯 Your Job Status</h3>
        <div className="live-indicator">
          <div className="pulse-dot"></div>
          Live Tracking
        </div>
      </div>

      <div className="status-progress">
        {statusSteps.map((step, index) => {
          const IconComponent = step.icon;
          return (
            <div key={step.id} className={`status-step ${step.completed ? 'completed' : 'pending'}`}>
              <div className="step-icon">
                <IconComponent size={16} />
              </div>
              <span className="step-label">{step.label}</span>
              {index < statusSteps.length - 1 && <div className="step-connector"></div>}
            </div>
          );
        })}
      </div>

      <div className="tracker-stats">
        <div className="stat">
          <span className="stat-number">{matchedTraders}</span>
          <span className="stat-label">Traders Matched</span>
        </div>
        <div className="stat">
          <span className="stat-number">{estimatedCompletion}</span>
          <span className="stat-label">Est. Response Time</span>
        </div>
        <div className="stat">
          <span className="stat-number">98%</span>
          <span className="stat-label">Success Rate</span>
        </div>
      </div>

      <div className="confidence-meter">
        <div className="confidence-bar">
          <div className="confidence-fill" style={{ width: '94%' }}></div>
        </div>
        <span className="confidence-text">94% Confidence Match Quality</span>
      </div>
    </div>
  );
}

// Price Transparency Widget
export function PriceTransparencyWidget() {
  const [selectedService, setSelectedService] = useState('plumbing');
  
  const priceData = {
    plumbing: {
      average: '£45-65/hour',
      range: '£35-85/hour',
      factors: ['Emergency call-out', 'Parts required', 'Complexity level', 'Location'],
      recentJobs: [
        { type: 'Leak repair', price: '£120', time: '2 hours', rating: 4.9 },
        { type: 'Boiler service', price: '£85', time: '1.5 hours', rating: 5.0 },
        { type: 'Pipe installation', price: '£280', time: '4 hours', rating: 4.8 }
      ]
    },
    electrical: {
      average: '£50-70/hour',
      range: '£40-95/hour',
      factors: ['Certification needed', 'Safety requirements', 'Materials cost', 'Urgency'],
      recentJobs: [
        { type: 'Socket installation', price: '£85', time: '1 hour', rating: 5.0 },
        { type: 'Consumer unit upgrade', price: '£450', time: '6 hours', rating: 4.9 },
        { type: 'Light fitting', price: '£45', time: '30 mins', rating: 4.8 }
      ]
    }
  };

  const currentData = priceData[selectedService as keyof typeof priceData];

  return (
    <div className="price-transparency-widget">
      <h3>💰 Transparent Pricing</h3>
      <p>See real market rates and recent job costs in your area</p>

      <div className="service-selector">
        <button 
          className={selectedService === 'plumbing' ? 'active' : ''}
          onClick={() => setSelectedService('plumbing')}
        >
          🔧 Plumbing
        </button>
        <button 
          className={selectedService === 'electrical' ? 'active' : ''}
          onClick={() => setSelectedService('electrical')}
        >
          ⚡ Electrical
        </button>
      </div>

      <div className="price-overview">
        <div className="price-stat">
          <span className="price-label">Market Average</span>
          <span className="price-value">{currentData.average}</span>
        </div>
        <div className="price-stat">
          <span className="price-label">Full Range</span>
          <span className="price-value">{currentData.range}</span>
        </div>
      </div>

      <div className="price-factors">
        <h4>Price Factors:</h4>
        <ul>
          {currentData.factors.map((factor, index) => (
            <li key={index}>{factor}</li>
          ))}
        </ul>
      </div>

      <div className="recent-jobs">
        <h4>Recent Jobs in Manchester:</h4>
        {currentData.recentJobs.map((job, index) => (
          <div key={index} className="job-example">
            <div className="job-info">
              <span className="job-type">{job.type}</span>
              <span className="job-time">{job.time}</span>
            </div>
            <div className="job-stats">
              <span className="job-price">{job.price}</span>
              <div className="job-rating">
                <Star size={12} fill="#ffd700" color="#ffd700" />
                {job.rating}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Smart Recommendation Engine
export function SmartRecommendations() {
  const recommendations = [
    {
      title: 'Best Value Match',
      description: 'Based on your location and job type',
      trader: 'Mike\'s Plumbing Services',
      rating: 4.9,
      price: '£45/hour',
      responseTime: '< 2 hours',
      badge: '🏆'
    },
    {
      title: 'Fastest Response',
      description: 'Available for emergency call-out',
      trader: 'Manchester Emergency Plumbing',
      rating: 4.8,
      price: '£55/hour',
      responseTime: '< 30 mins',
      badge: '⚡'
    },
    {
      title: 'Most Reviews',
      description: '247 verified customer reviews',
      trader: 'City Centre Plumbing Co.',
      rating: 4.7,
      price: '£50/hour',
      responseTime: '< 1 hour',
      badge: '⭐'
    }
  ];

  return (
    <div className="smart-recommendations">
      <h3>🧠 AI-Powered Recommendations</h3>
      <p>Personalized matches based on your specific needs</p>

      <div className="recommendations-grid">
        {recommendations.map((rec, index) => (
          <div key={index} className="recommendation-card">
            <div className="rec-header">
              <span className="rec-badge">{rec.badge}</span>
              <h4>{rec.title}</h4>
            </div>
            <p className="rec-description">{rec.description}</p>
            
            <div className="trader-info">
              <div className="trader-name">{rec.trader}</div>
              <div className="trader-stats">
                <span className="rating">
                  <Star size={12} fill="#ffd700" color="#ffd700" />
                  {rec.rating}
                </span>
                <span className="price">{rec.price}</span>
                <span className="response-time">{rec.responseTime}</span>
              </div>
            </div>

            <button className="select-trader-btn">
              Select This Trader
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// Customer Protection Dashboard
export function CustomerProtectionDashboard() {
  return (
    <div className="protection-dashboard">
      <h3>🛡️ Your Protection Suite</h3>
      <p>Comprehensive coverage for peace of mind</p>

      <div className="protection-grid">
        <div className="protection-item">
          <Shield className="protection-icon" />
          <h4>£10M Insurance</h4>
          <p>All work covered by comprehensive liability insurance</p>
          <div className="protection-status verified">✓ Active</div>
        </div>

        <div className="protection-item">
          <CheckCircle2 className="protection-icon" />
          <h4>Quality Guarantee</h4>
          <p>100% satisfaction or we'll make it right</p>
          <div className="protection-status verified">✓ Included</div>
        </div>

        <div className="protection-item">
          <Clock className="protection-icon" />
          <h4>Completion Promise</h4>
          <p>On-time delivery or compensation applies</p>
          <div className="protection-status verified">✓ Protected</div>
        </div>

        <div className="protection-item">
          <TrendingUp className="protection-icon" />
          <h4>Price Protection</h4>
          <p>No surprise charges - agreed price guaranteed</p>
          <div className="protection-status verified">✓ Locked In</div>
        </div>
      </div>

      <div className="protection-summary">
        <h4>What This Means For You:</h4>
        <ul>
          <li>Zero financial risk - full insurance coverage</li>
          <li>Quality work guaranteed or full refund</li>
          <li>Transparent, fixed pricing</li>
          <li>Professional, vetted tradespeople only</li>
          <li>24/7 customer support</li>
        </ul>
      </div>
    </div>
  );
}

// Instant Quote Estimator
export function InstantQuoteEstimator() {
  const [selectedJob, setSelectedJob] = useState('');
  const [urgency, setUrgency] = useState('standard');
  const [location, setLocation] = useState('central');

  const jobTypes = [
    { id: 'plumbing-repair', name: 'Plumbing Repair', basePrice: 85 },
    { id: 'electrical-work', name: 'Electrical Work', basePrice: 95 },
    { id: 'heating-service', name: 'Heating Service', basePrice: 120 },
    { id: 'building-work', name: 'Building Work', basePrice: 200 }
  ];

  const urgencyMultiplier = {
    'standard': 1,
    'urgent': 1.3,
    'emergency': 1.7
  };

  const locationMultiplier = {
    'central': 1.1,
    'suburban': 1,
    'outer': 0.9
  };

  const calculateEstimate = () => {
    const job = jobTypes.find(j => j.id === selectedJob);
    if (!job) return '£0';

    const base = job.basePrice;
    const urgencyMult = urgencyMultiplier[urgency as keyof typeof urgencyMultiplier];
    const locationMult = locationMultiplier[location as keyof typeof locationMultiplier];
    
    const estimate = Math.round(base * urgencyMult * locationMult);
    const range = [Math.round(estimate * 0.8), Math.round(estimate * 1.2)];
    
    return `£${range[0]} - £${range[1]}`;
  };

  return (
    <div className="instant-quote-estimator">
      <h3>⚡ Instant Quote Estimator</h3>
      <p>Get a rough estimate before posting your job</p>

      <div className="estimator-form">
        <div className="form-group">
          <label>Job Type:</label>
          <select value={selectedJob} onChange={(e) => setSelectedJob(e.target.value)}>
            <option value="">Select a job type</option>
            {jobTypes.map(job => (
              <option key={job.id} value={job.id}>{job.name}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Urgency:</label>
          <div className="radio-group">
            <label className="radio-option">
              <input 
                type="radio" 
                name="urgency" 
                value="standard" 
                checked={urgency === 'standard'}
                onChange={(e) => setUrgency(e.target.value)}
              />
              Standard (2-3 days)
            </label>
            <label className="radio-option">
              <input 
                type="radio" 
                name="urgency" 
                value="urgent" 
                checked={urgency === 'urgent'}
                onChange={(e) => setUrgency(e.target.value)}
              />
              Urgent (Same day) +30%
            </label>
            <label className="radio-option">
              <input 
                type="radio" 
                name="urgency" 
                value="emergency" 
                checked={urgency === 'emergency'}
                onChange={(e) => setUrgency(e.target.value)}
              />
              Emergency (2-4 hours) +70%
            </label>
          </div>
        </div>

        <div className="form-group">
          <label>Location:</label>
          <div className="radio-group">
            <label className="radio-option">
              <input 
                type="radio" 
                name="location" 
                value="central" 
                checked={location === 'central'}
                onChange={(e) => setLocation(e.target.value)}
              />
              City Centre
            </label>
            <label className="radio-option">
              <input 
                type="radio" 
                name="location" 
                value="suburban" 
                checked={location === 'suburban'}
                onChange={(e) => setLocation(e.target.value)}
              />
              Suburban Manchester
            </label>
            <label className="radio-option">
              <input 
                type="radio" 
                name="location" 
                value="outer" 
                checked={location === 'outer'}
                onChange={(e) => setLocation(e.target.value)}
              />
              Greater Manchester
            </label>
          </div>
        </div>
      </div>

      {selectedJob && (
        <div className="estimate-result">
          <div className="estimate-price">{calculateEstimate()}</div>
          <div className="estimate-note">
            * Estimated range. Final quotes may vary based on specific requirements.
            Get exact quotes from verified traders by posting your job.
          </div>
          <button className="post-job-btn">
            Post Job for Exact Quotes
          </button>
        </div>
      )}
    </div>
  );
}

// Customer Success Stories with ROI
export function CustomerSuccessShowcase() {
  const successStories = [
    {
      name: 'Sarah M.',
      location: 'Didsbury',
      jobType: 'Kitchen Renovation',
      savedAmount: '£2,400',
      timeframe: '2 weeks faster',
      highlight: 'Found 3 competing quotes within 6 hours',
      rating: 5,
      quote: 'The AI matching saved me weeks of research. Got the perfect team at 30% less than expected!'
    },
    {
      name: 'James R.',
      location: 'Chorlton',
      jobType: 'Emergency Plumbing',
      savedAmount: '£180',
      timeframe: '< 2 hours response',
      highlight: 'Emergency callout on Sunday',
      rating: 5,
      quote: 'Burst pipe on a Sunday evening - had a plumber round within 90 minutes. Incredible service!'
    },
    {
      name: 'Lisa K.',
      location: 'Salford',
      jobType: 'Full Rewiring',
      savedAmount: '£1,850',
      timeframe: '1 week ahead of schedule',
      highlight: 'All certified and insured',
      rating: 5,
      quote: 'The quality guarantee gave me confidence. Work completed perfectly and on budget.'
    }
  ];

  return (
    <div className="customer-success-showcase">
      <h3>💡 Real Customer Success Stories</h3>
      <p>See how customers are saving money and time with our platform</p>

      <div className="success-stories-grid">
        {successStories.map((story, index) => (
          <div key={index} className="success-story-card">
            <div className="story-header">
              <div className="customer-info">
                <div className="customer-name">{story.name}</div>
                <div className="customer-location">{story.location}</div>
              </div>
              <div className="story-rating">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={14} fill="#ffd700" color="#ffd700" />
                ))}
              </div>
            </div>

            <div className="job-type">{story.jobType}</div>
            
            <div className="success-metrics">
              <div className="metric">
                <span className="metric-value">💰 {story.savedAmount}</span>
                <span className="metric-label">Saved</span>
              </div>
              <div className="metric">
                <span className="metric-value">⏰ {story.timeframe}</span>
                <span className="metric-label">Timeline</span>
              </div>
            </div>

            <div className="story-highlight">
              ✨ {story.highlight}
            </div>

            <blockquote className="story-quote">
              "{story.quote}"
            </blockquote>
          </div>
        ))}
      </div>

      <div className="success-cta">
        <h4>Ready to Join Them?</h4>
        <button className="success-cta-btn">
          Start Your Success Story
        </button>
      </div>
    </div>
  );
}
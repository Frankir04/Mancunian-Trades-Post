'use client';

import { useState } from 'react';
import Link from 'next/link';

interface InsuranceProfile {
  projectType: string;
  projectValue: number;
  propertyType: string;
  propertyValue: number;
  location: string;
  hasExistingInsurance: boolean;
  currentInsurer?: string;
  specificRequirements: string[];
  timeline: string;
}

interface InsuranceRecommendation {
  type: string;
  provider: string;
  coverage: string;
  premium: {
    annual: number;
    monthly: number;
  };
  features: string[];
  pros: string[];
  cons: string[];
  rating: number;
  bestFor: string;
}

const projectTypes = [
  'Kitchen renovation',
  'Bathroom renovation', 
  'Loft conversion',
  'Extension',
  'Roof repairs',
  'Electrical work',
  'Plumbing work',
  'General maintenance',
  'Garden/landscaping',
  'Other renovation'
];

const propertyTypes = [
  'Detached house',
  'Semi-detached house',
  'Terraced house',
  'Flat/apartment',
  'Bungalow',
  'Other'
];

const mockRecommendations: InsuranceRecommendation[] = [
  {
    type: 'Home Insurance Plus',
    provider: 'DirectLine',
    coverage: 'Buildings & Contents + Renovation Cover',
    premium: { annual: 485, monthly: 42 },
    features: [
      'Up to £50,000 renovation cover',
      'Temporary accommodation',
      'Alternative quotes cover',
      'No excess on approved tradespeople'
    ],
    pros: [
      'Excellent renovation-specific coverage',
      'Fast claims processing',
      'Covers material price increases'
    ],
    cons: [
      'Higher premium than basic policies',
      'Requires pre-approval for major works'
    ],
    rating: 4.6,
    bestFor: 'Major renovations and extensions'
  },
  {
    type: 'Renovation Shield',
    provider: 'Aviva',
    coverage: 'Specialist Renovation Insurance',
    premium: { annual: 320, monthly: 28 },
    features: [
      'Up to £25,000 project cover',
      'Damage by contractors covered',
      'Theft of materials protection',
      'Public liability extension'
    ],
    pros: [
      'Competitive pricing',
      'Good customer service',
      'Flexible payment options'
    ],
    cons: [
      'Lower coverage limits',
      'Limited temporary accommodation'
    ],
    rating: 4.2,
    bestFor: 'Medium-scale renovations'
  },
  {
    type: 'Trade Safe Home',
    provider: 'Zurich',
    coverage: 'Enhanced Home + Trade Protection',
    premium: { annual: 590, monthly: 52 },
    features: [
      'Unlimited renovation cover',
      'Professional indemnity protection',
      'Quality guarantee insurance',
      'Emergency contractor call-out'
    ],
    pros: [
      'Comprehensive coverage',
      'Premium brand reliability',
      'Excellent support services'
    ],
    cons: [
      'Higher cost',
      'Complex terms and conditions'
    ],
    rating: 4.8,
    bestFor: 'High-value properties and complex projects'
  }
];

export default function InsuranceAdvisorPage() {
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState<InsuranceProfile>({
    projectType: '',
    projectValue: 0,
    propertyType: '',
    propertyValue: 0,
    location: '',
    hasExistingInsurance: false,
    currentInsurer: '',
    specificRequirements: [],
    timeline: ''
  });
  
  const [recommendations, setRecommendations] = useState<InsuranceRecommendation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showComparison, setShowComparison] = useState(false);

  const totalSteps = 3;

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      generateRecommendations();
    }
  };

  const generateRecommendations = async () => {
    setIsLoading(true);
    try {
      // TODO: Replace with actual API call
      // const response = await fetch('/api/insurance/recommendations', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(profile)
      // });
      // const data = await response.json();
      // setRecommendations(data);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      setRecommendations(mockRecommendations);
      setStep(4);
    } catch (error) {
      console.error('Error generating recommendations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addRequirement = (requirement: string) => {
    if (requirement.trim() && !profile.specificRequirements.includes(requirement.trim())) {
      setProfile(prev => ({
        ...prev,
        specificRequirements: [...prev.specificRequirements, requirement.trim()]
      }));
    }
  };

  const removeRequirement = (index: number) => {
    setProfile(prev => ({
      ...prev,
      specificRequirements: prev.specificRequirements.filter((_, i) => i !== index)
    }));
  };

  const canProceedToNext = () => {
    switch (step) {
      case 1:
        return profile.projectType && profile.projectValue > 0;
      case 2:
        return profile.propertyType && profile.propertyValue > 0 && profile.location;
      case 3:
        return profile.timeline;
      default:
        return false;
    }
  };

  if (isLoading) {
    return (
      <div className="container">
        <div className="loading-state">
          <div className="spinner"></div>
          <h2>Analyzing Your Requirements</h2>
          <p>Finding the best insurance options for your project...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="advisor-header">
        <h1>Insurance Advisory Service</h1>
        <p>Get personalized insurance recommendations for your home improvement project</p>
        <Link href="/insurance" className="btn-secondary">
          ← Back to Insurance Hub
        </Link>
      </div>

      {step <= 3 && (
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${(step / totalSteps) * 100}%` }}></div>
          <div className="progress-text">Step {step} of {totalSteps}</div>
        </div>
      )}

      {/* Step 1: Project Details */}
      {step === 1 && (
        <div className="form-step">
          <h2>Tell us about your project</h2>
          
          <div className="form-group">
            <label htmlFor="projectType">What type of work are you planning?</label>
            <select
              id="projectType"
              value={profile.projectType}
              onChange={(e) => setProfile(prev => ({ ...prev, projectType: e.target.value }))}
              required
            >
              <option value="">Select project type</option>
              {projectTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="projectValue">Estimated project value</label>
            <div className="currency-input">
              <span className="currency-symbol">£</span>
              <input
                id="projectValue"
                type="number"
                min="100"
                step="100"
                value={profile.projectValue || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, projectValue: parseInt(e.target.value) || 0 }))}
                placeholder="5000"
                required
              />
            </div>
            <div className="form-hint">
              Include materials, labor, and any additional costs
            </div>
          </div>

          <div className="project-value-guide">
            <h3>Typical Project Values</h3>
            <div className="value-examples">
              <div className="value-item">
                <span className="project">Kitchen renovation</span>
                <span className="range">£8,000 - £25,000</span>
              </div>
              <div className="value-item">
                <span className="project">Bathroom renovation</span>
                <span className="range">£5,000 - £15,000</span>
              </div>
              <div className="value-item">
                <span className="project">Loft conversion</span>
                <span className="range">£15,000 - £40,000</span>
              </div>
              <div className="value-item">
                <span className="project">Extension</span>
                <span className="range">£20,000 - £60,000</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Property Details */}
      {step === 2 && (
        <div className="form-step">
          <h2>About your property</h2>
          
          <div className="form-group">
            <label htmlFor="propertyType">Property type</label>
            <select
              id="propertyType"
              value={profile.propertyType}
              onChange={(e) => setProfile(prev => ({ ...prev, propertyType: e.target.value }))}
              required
            >
              <option value="">Select property type</option>
              {propertyTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="propertyValue">Estimated property value</label>
            <div className="currency-input">
              <span className="currency-symbol">£</span>
              <input
                id="propertyValue"
                type="number"
                min="50000"
                step="5000"
                value={profile.propertyValue || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, propertyValue: parseInt(e.target.value) || 0 }))}
                placeholder="250000"
                required
              />
            </div>
            <div className="form-hint">
              Current market value of your property
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="location">Location (Area in Manchester)</label>
            <input
              id="location"
              type="text"
              value={profile.location}
              onChange={(e) => setProfile(prev => ({ ...prev, location: e.target.value }))}
              placeholder="e.g., Didsbury, Northern Quarter, Chorlton"
              required
            />
          </div>

          <div className="form-group">
            <label>Do you currently have home insurance?</label>
            <div className="radio-group">
              <label className="radio-label">
                <input
                  type="radio"
                  value="yes"
                  checked={profile.hasExistingInsurance}
                  onChange={() => setProfile(prev => ({ ...prev, hasExistingInsurance: true }))}
                />
                Yes, I have existing home insurance
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  value="no"
                  checked={!profile.hasExistingInsurance}
                  onChange={() => setProfile(prev => ({ ...prev, hasExistingInsurance: false }))}
                />
                No, I need new insurance
              </label>
            </div>
          </div>

          {profile.hasExistingInsurance && (
            <div className="form-group">
              <label htmlFor="currentInsurer">Current insurer (optional)</label>
              <input
                id="currentInsurer"
                type="text"
                value={profile.currentInsurer || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, currentInsurer: e.target.value }))}
                placeholder="e.g., DirectLine, Aviva, Zurich"
              />
            </div>
          )}
        </div>
      )}

      {/* Step 3: Requirements */}
      {step === 3 && (
        <div className="form-step">
          <h2>Your specific requirements</h2>
          
          <div className="form-group">
            <label htmlFor="timeline">When do you plan to start?</label>
            <select
              id="timeline"
              value={profile.timeline}
              onChange={(e) => setProfile(prev => ({ ...prev, timeline: e.target.value }))}
              required
            >
              <option value="">Select timeline</option>
              <option value="immediate">Immediately (within 2 weeks)</option>
              <option value="month">Within a month</option>
              <option value="quarter">Within 3 months</option>
              <option value="later">More than 3 months</option>
            </select>
          </div>

          <div className="form-group">
            <label>Special requirements (optional)</label>
            <div className="requirements-input">
              <input
                type="text"
                placeholder="e.g., High-value contents, Listed building, Eco-friendly materials"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addRequirement(e.currentTarget.value);
                    e.currentTarget.value = '';
                  }
                }}
              />
              <button 
                type="button"
                onClick={(e) => {
                  const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                  addRequirement(input.value);
                  input.value = '';
                }}
              >
                Add
              </button>
            </div>
            
            {profile.specificRequirements.length > 0 && (
              <div className="requirements-list">
                {profile.specificRequirements.map((req, index) => (
                  <div key={index} className="requirement-item">
                    {req}
                    <button type="button" onClick={() => removeRequirement(index)}>×</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="info-box">
            <h3>Why we ask these questions</h3>
            <ul>
              <li>Project type and value determine coverage requirements</li>
              <li>Property details affect risk assessment and premiums</li>
              <li>Timeline helps us prioritize urgent vs standard policies</li>
              <li>Special requirements ensure we find suitable coverage</li>
            </ul>
          </div>
        </div>
      )}

      {/* Step 4: Recommendations */}
      {step === 4 && recommendations.length > 0 && (
        <div className="recommendations-section">
          <div className="recommendations-header">
            <h2>Your Personalized Recommendations</h2>
            <p>Based on your project: {profile.projectType} (£{profile.projectValue.toLocaleString()})</p>
            
            <div className="view-controls">
              <button 
                className={`view-btn ${!showComparison ? 'active' : ''}`}
                onClick={() => setShowComparison(false)}
              >
                Detailed View
              </button>
              <button 
                className={`view-btn ${showComparison ? 'active' : ''}`}
                onClick={() => setShowComparison(true)}
              >
                Compare All
              </button>
            </div>
          </div>

          {!showComparison ? (
            <div className="recommendations-grid">
              {recommendations.map((rec, index) => (
                <div key={index} className={`recommendation-card ${index === 0 ? 'recommended' : ''}`}>
                  {index === 0 && <div className="best-match-badge">Best Match</div>}
                  
                  <div className="recommendation-header">
                    <h3>{rec.type}</h3>
                    <div className="provider">{rec.provider}</div>
                    <div className="rating">
                      <span className="stars">{'★'.repeat(Math.floor(rec.rating))}</span>
                      <span className="rating-value">{rec.rating}</span>
                    </div>
                  </div>

                  <div className="coverage-info">
                    <div className="coverage">{rec.coverage}</div>
                    <div className="premium">
                      <span className="amount">£{rec.premium.annual}/year</span>
                      <span className="monthly">or £{rec.premium.monthly}/month</span>
                    </div>
                  </div>

                  <div className="features">
                    <h4>Key Features</h4>
                    <ul>
                      {rec.features.map((feature, i) => (
                        <li key={i}>{feature}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="pros-cons">
                    <div className="pros">
                      <h4>Pros</h4>
                      <ul>
                        {rec.pros.map((pro, i) => (
                          <li key={i}>✓ {pro}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="cons">
                      <h4>Cons</h4>
                      <ul>
                        {rec.cons.map((con, i) => (
                          <li key={i}>• {con}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="best-for">
                    <strong>Best for:</strong> {rec.bestFor}
                  </div>

                  <div className="recommendation-actions">
                    <button className="btn btn-primary">Get Quote</button>
                    <button className="btn-secondary">Learn More</button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="comparison-table">
              <table>
                <thead>
                  <tr>
                    <th>Feature</th>
                    {recommendations.map((rec, index) => (
                      <th key={index}>
                        <div className="provider-header">
                          <div className="provider-name">{rec.provider}</div>
                          <div className="product-name">{rec.type}</div>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Annual Premium</strong></td>
                    {recommendations.map((rec, index) => (
                      <td key={index}>£{rec.premium.annual}</td>
                    ))}
                  </tr>
                  <tr>
                    <td><strong>Monthly Premium</strong></td>
                    {recommendations.map((rec, index) => (
                      <td key={index}>£{rec.premium.monthly}</td>
                    ))}
                  </tr>
                  <tr>
                    <td><strong>Rating</strong></td>
                    {recommendations.map((rec, index) => (
                      <td key={index}>{rec.rating}/5</td>
                    ))}
                  </tr>
                  <tr>
                    <td><strong>Coverage</strong></td>
                    {recommendations.map((rec, index) => (
                      <td key={index}>{rec.coverage}</td>
                    ))}
                  </tr>
                  <tr>
                    <td><strong>Best For</strong></td>
                    {recommendations.map((rec, index) => (
                      <td key={index}>{rec.bestFor}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          <div className="next-steps">
            <h3>Next Steps</h3>
            <div className="steps-grid">
              <div className="step-item">
                <div className="step-number">1</div>
                <div className="step-content">
                  <h4>Compare Quotes</h4>
                  <p>Get detailed quotes from your preferred providers</p>
                </div>
              </div>
              <div className="step-item">
                <div className="step-number">2</div>
                <div className="step-content">
                  <h4>Review Terms</h4>
                  <p>Carefully review policy terms and coverage limits</p>
                </div>
              </div>
              <div className="step-item">
                <div className="step-number">3</div>
                <div className="step-content">
                  <h4>Purchase Policy</h4>
                  <p>Secure your insurance before starting work</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {step <= 3 && (
        <div className="form-navigation">
          {step > 1 && (
            <button 
              type="button"
              className="btn-secondary"
              onClick={() => setStep(step - 1)}
            >
              ← Previous
            </button>
          )}
          
          <button 
            type="button"
            className="btn"
            onClick={handleNext}
            disabled={!canProceedToNext()}
          >
            {step === totalSteps ? 'Get Recommendations' : 'Next →'}
          </button>
        </div>
      )}

      <style jsx>{`
        .advisor-header {
          margin-bottom: 2rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--border-color);
        }

        .progress-bar {
          position: relative;
          height: 6px;
          background: var(--border-color);
          border-radius: 3px;
          margin-bottom: 3rem;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          background: var(--primary-color);
          transition: width 0.3s ease;
        }

        .progress-text {
          text-align: center;
          margin-top: 0.5rem;
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        .form-step {
          max-width: 600px;
          margin: 0 auto;
          min-height: 400px;
        }

        .form-step h2 {
          margin-bottom: 2rem;
          color: var(--primary-color);
        }

        .currency-input {
          position: relative;
          display: flex;
          align-items: center;
        }

        .currency-symbol {
          position: absolute;
          left: 12px;
          color: var(--text-secondary);
          font-weight: 500;
          z-index: 1;
        }

        .currency-input input {
          padding-left: 2rem;
        }

        .project-value-guide {
          margin-top: 2rem;
          padding: 1.5rem;
          background: var(--hover-bg);
          border-radius: 8px;
        }

        .project-value-guide h3 {
          margin: 0 0 1rem 0;
          color: var(--primary-color);
        }

        .value-examples {
          display: grid;
          gap: 0.5rem;
        }

        .value-item {
          display: flex;
          justify-content: space-between;
          padding: 0.5rem 0;
          border-bottom: 1px solid var(--border-color);
        }

        .value-item:last-child {
          border-bottom: none;
        }

        .project {
          font-weight: 500;
        }

        .range {
          color: var(--text-secondary);
        }

        .radio-group {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .radio-label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
        }

        .requirements-input {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }

        .requirements-input input {
          flex: 1;
        }

        .requirements-input button {
          padding: 0.5rem 1rem;
          background: var(--primary-color);
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
        }

        .requirements-list {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .requirement-item {
          background: var(--primary-color);
          color: white;
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
          font-size: 0.875rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .requirement-item button {
          background: none;
          border: none;
          color: white;
          cursor: pointer;
          padding: 0;
        }

        .info-box {
          margin-top: 2rem;
          padding: 1.5rem;
          background: #e3f2fd;
          border-radius: 8px;
          border-left: 4px solid var(--primary-color);
        }

        .info-box h3 {
          margin: 0 0 1rem 0;
          color: var(--primary-color);
        }

        .info-box ul {
          margin: 0;
          padding-left: 1rem;
        }

        .info-box li {
          margin-bottom: 0.5rem;
        }

        .form-navigation {
          display: flex;
          justify-content: space-between;
          margin-top: 3rem;
          padding-top: 2rem;
          border-top: 1px solid var(--border-color);
          max-width: 600px;
          margin-left: auto;
          margin-right: auto;
        }

        .form-navigation button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .loading-state {
          text-align: center;
          padding: 4rem 2rem;
        }

        .spinner {
          width: 60px;
          height: 60px;
          border: 6px solid var(--border-color);
          border-top: 6px solid var(--primary-color);
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 2rem auto;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .recommendations-header {
          margin-bottom: 2rem;
          text-align: center;
        }

        .view-controls {
          display: flex;
          gap: 0.5rem;
          justify-content: center;
          margin-top: 1rem;
        }

        .view-btn {
          padding: 0.5rem 1rem;
          border: 1px solid var(--border-color);
          background: white;
          border-radius: 4px;
          cursor: pointer;
        }

        .view-btn.active {
          background: var(--primary-color);
          color: white;
          border-color: var(--primary-color);
        }

        .recommendations-grid {
          display: grid;
          gap: 2rem;
          margin-bottom: 3rem;
        }

        .recommendation-card {
          position: relative;
          background: var(--card-bg);
          border: 1px solid var(--border-color);
          border-radius: 8px;
          padding: 2rem;
        }

        .recommendation-card.recommended {
          border-color: var(--primary-color);
          box-shadow: 0 0 0 1px var(--primary-color);
        }

        .best-match-badge {
          position: absolute;
          top: -10px;
          left: 2rem;
          background: var(--primary-color);
          color: white;
          padding: 0.25rem 1rem;
          border-radius: 12px;
          font-size: 0.875rem;
          font-weight: 600;
        }

        .recommendation-header {
          margin-bottom: 1.5rem;
        }

        .recommendation-header h3 {
          margin: 0 0 0.5rem 0;
          color: var(--primary-color);
        }

        .provider {
          font-size: 1.1rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
        }

        .rating {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .stars {
          color: #ffa000;
        }

        .rating-value {
          font-weight: 500;
        }

        .coverage-info {
          margin-bottom: 1.5rem;
          padding: 1rem;
          background: var(--hover-bg);
          border-radius: 4px;
        }

        .coverage {
          font-weight: 500;
          margin-bottom: 0.5rem;
        }

        .premium .amount {
          font-size: 1.25rem;
          font-weight: bold;
          color: var(--primary-color);
        }

        .premium .monthly {
          color: var(--text-secondary);
          font-size: 0.875rem;
        }

        .features {
          margin-bottom: 1.5rem;
        }

        .features h4 {
          margin: 0 0 0.5rem 0;
        }

        .features ul {
          margin: 0;
          padding-left: 1rem;
        }

        .features li {
          margin-bottom: 0.25rem;
          font-size: 0.875rem;
        }

        .pros-cons {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .pros h4, .cons h4 {
          margin: 0 0 0.5rem 0;
          font-size: 0.875rem;
        }

        .pros ul, .cons ul {
          margin: 0;
          padding: 0;
          list-style: none;
        }

        .pros li, .cons li {
          margin-bottom: 0.25rem;
          font-size: 0.875rem;
        }

        .pros li {
          color: var(--success-color);
        }

        .cons li {
          color: var(--text-secondary);
        }

        .best-for {
          margin-bottom: 1.5rem;
          padding: 1rem;
          background: #e8f5e8;
          border-radius: 4px;
          font-size: 0.875rem;
        }

        .recommendation-actions {
          display: flex;
          gap: 1rem;
        }

        .comparison-table {
          overflow-x: auto;
          margin-bottom: 3rem;
        }

        .comparison-table table {
          width: 100%;
          border-collapse: collapse;
          background: white;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .comparison-table th,
        .comparison-table td {
          padding: 1rem;
          text-align: left;
          border-bottom: 1px solid var(--border-color);
        }

        .comparison-table th {
          background: var(--hover-bg);
          font-weight: 600;
        }

        .provider-header {
          text-align: center;
        }

        .provider-name {
          font-weight: bold;
          margin-bottom: 0.25rem;
        }

        .product-name {
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        .next-steps {
          margin-top: 3rem;
          padding: 2rem;
          background: var(--hover-bg);
          border-radius: 8px;
        }

        .next-steps h3 {
          margin: 0 0 1.5rem 0;
          text-align: center;
          color: var(--primary-color);
        }

        .steps-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
        }

        .step-item {
          display: flex;
          gap: 1rem;
          align-items: flex-start;
        }

        .step-number {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: var(--primary-color);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          flex-shrink: 0;
        }

        .step-content h4 {
          margin: 0 0 0.5rem 0;
        }

        .step-content p {
          margin: 0;
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        @media (max-width: 768px) {
          .pros-cons {
            grid-template-columns: 1fr;
          }

          .recommendation-actions {
            flex-direction: column;
          }

          .comparison-table {
            font-size: 0.875rem;
          }

          .steps-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
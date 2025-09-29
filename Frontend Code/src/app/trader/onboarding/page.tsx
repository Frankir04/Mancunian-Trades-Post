'use client';

import { useState } from 'react';
import { 
  User, 
  MapPin, 
  Briefcase, 
  Shield, 
  Camera, 
  CreditCard,
  CheckCircle,
  ArrowRight,
  Upload
} from 'lucide-react';

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  completed: boolean;
}

export default function TraderOnboarding() {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    // Basic Info
    businessName: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    
    // Location & Coverage
    postcode: '',
    coverageRadius: '10',
    
    // Trade Skills
    primaryTrade: '',
    secondaryTrades: [],
    yearsExperience: '',
    
    // Verification
    insuranceUploaded: false,
    idUploaded: false,
    
    // Business Setup
    bankDetails: false,
    portfolio: []
  });

  const steps: OnboardingStep[] = [
    {
      id: 'basic',
      title: 'Basic Information',
      description: 'Tell us about yourself and your business',
      completed: false
    },
    {
      id: 'location',
      title: 'Coverage Area', 
      description: 'Where do you work?',
      completed: false
    },
    {
      id: 'skills',
      title: 'Skills & Experience',
      description: 'What trades do you specialize in?',
      completed: false
    },
    {
      id: 'verification',
      title: 'Verification Documents',
      description: 'Upload insurance and ID for trust badges',
      completed: false
    },
    {
      id: 'portfolio',
      title: 'Portfolio',
      description: 'Show off your best work',
      completed: false
    },
    {
      id: 'payment',
      title: 'Payment Setup',
      description: 'How you\'ll get paid for jobs',
      completed: false
    }
  ];

  const trades = [
    'Plumber', 'Electrician', 'Builder', 'Carpenter', 'Painter & Decorator',
    'Roofer', 'Plasterer', 'Tiler', 'Flooring Specialist', 'Handyman',
    'Heating Engineer', 'Gardener/Landscaper', 'Bathroom Fitter', 'Kitchen Fitter'
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <div className="onboarding-page">
      <div className="container">
        <div className="onboarding-header">
          <h1>Welcome to Mancunian Trades</h1>
          <p>Let's get your profile set up so you can start receiving quality leads</p>
          
          {/* Progress Bar */}
          <div className="progress-bar">
            {steps.map((step, index) => (
              <div 
                key={step.id}
                className={`progress-step ${index <= currentStep ? 'active' : ''} ${index < currentStep ? 'completed' : ''}`}
              >
                <div className="step-number">
                  {index < currentStep ? <CheckCircle size={20} /> : index + 1}
                </div>
                <div className="step-info">
                  <div className="step-title">{step.title}</div>
                  <div className="step-description">{step.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="onboarding-content">
          {/* Step 1: Basic Information */}
          {currentStep === 0 && (
            <div className="step-content">
              <div className="step-icon">
                <User size={48} />
              </div>
              <h2>Basic Information</h2>
              <p>Tell us about yourself and your business so customers can find and trust you.</p>
              
              <form className="onboarding-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Business Name (optional)</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Smith Plumbing Services"
                      value={formData.businessName}
                      onChange={(e) => setFormData({...formData, businessName: e.target.value})}
                    />
                  </div>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label>First Name *</label>
                    <input 
                      type="text" 
                      placeholder="John"
                      value={formData.firstName}
                      onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Last Name *</label>
                    <input 
                      type="text" 
                      placeholder="Smith"
                      value={formData.lastName}
                      onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                      required
                    />
                  </div>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label>Email Address *</label>
                    <input 
                      type="email" 
                      placeholder="john@smithplumbing.co.uk"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone Number *</label>
                    <input 
                      type="tel" 
                      placeholder="07123 456789"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      required
                    />
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* Step 2: Location & Coverage */}
          {currentStep === 1 && (
            <div className="step-content">
              <div className="step-icon">
                <MapPin size={48} />
              </div>
              <h2>Coverage Area</h2>
              <p>Let us know where you're based and how far you're willing to travel for jobs.</p>
              
              <form className="onboarding-form">
                <div className="form-group">
                  <label>Your Postcode *</label>
                  <input 
                    type="text" 
                    placeholder="M1 1AA"
                    value={formData.postcode}
                    onChange={(e) => setFormData({...formData, postcode: e.target.value})}
                  />
                  <small>This helps us match you with nearby customers</small>
                </div>
                
                <div className="form-group">
                  <label>How far will you travel? *</label>
                  <select 
                    value={formData.coverageRadius}
                    onChange={(e) => setFormData({...formData, coverageRadius: e.target.value})}
                  >
                    <option value="5">5 miles</option>
                    <option value="10">10 miles</option>
                    <option value="15">15 miles</option>
                    <option value="20">20 miles</option>
                    <option value="30">30+ miles</option>
                  </select>
                </div>
                
                <div className="coverage-preview">
                  <p>💡 <strong>Tip:</strong> Wider coverage areas typically receive more leads, but you can always adjust this later.</p>
                </div>
              </form>
            </div>
          )}

          {/* Step 3: Skills & Experience */}
          {currentStep === 2 && (
            <div className="step-content">
              <div className="step-icon">
                <Briefcase size={48} />
              </div>
              <h2>Skills & Experience</h2>
              <p>What trades do you specialize in? This helps us send you the right leads.</p>
              
              <form className="onboarding-form">
                <div className="form-group">
                  <label>Primary Trade *</label>
                  <select 
                    value={formData.primaryTrade}
                    onChange={(e) => setFormData({...formData, primaryTrade: e.target.value})}
                  >
                    <option value="">Select your main trade</option>
                    {trades.map(trade => (
                      <option key={trade} value={trade}>{trade}</option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Years of Experience *</label>
                  <select 
                    value={formData.yearsExperience}
                    onChange={(e) => setFormData({...formData, yearsExperience: e.target.value})}
                  >
                    <option value="">Select experience level</option>
                    <option value="1-2">1-2 years</option>
                    <option value="3-5">3-5 years</option>
                    <option value="6-10">6-10 years</option>
                    <option value="11-15">11-15 years</option>
                    <option value="15+">15+ years</option>
                  </select>
                </div>
                
                <div className="skills-info">
                  <p>💡 <strong>Note:</strong> You can add additional trades and specializations after completing setup.</p>
                </div>
              </form>
            </div>
          )}

          {/* Navigation */}
          <div className="step-navigation">
            {currentStep > 0 && (
              <button 
                onClick={handlePrevious}
                className="btn-secondary"
              >
                Previous
              </button>
            )}
            
            <button 
              onClick={handleNext}
              className="btn-primary"
              disabled={currentStep === steps.length - 1}
            >
              {currentStep === steps.length - 1 ? 'Complete Setup' : 'Continue'}
              {currentStep < steps.length - 1 && <ArrowRight size={20} />}
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        .onboarding-page {
          min-height: 100vh;
          background: var(--bg);
          padding: 40px 0;
        }

        .container {
          max-width: 800px;
          margin: 0 auto;
          padding: 0 20px;
        }

        .onboarding-header {
          text-align: center;
          margin-bottom: 48px;
        }

        .onboarding-header h1 {
          color: var(--fg);
          margin-bottom: 16px;
        }

        .onboarding-header p {
          color: var(--muted);
          font-size: 1.125rem;
          margin-bottom: 40px;
        }

        .progress-bar {
          display: flex;
          gap: 24px;
          justify-content: center;
          flex-wrap: wrap;
          margin-bottom: 40px;
        }

        .progress-step {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px 20px;
          background: var(--card);
          border-radius: 12px;
          border: 2px solid var(--border);
          min-width: 200px;
          transition: all 0.3s ease;
        }

        .progress-step.active {
          border-color: var(--primary);
          background: rgba(255, 215, 0, 0.05);
        }

        .progress-step.completed {
          border-color: var(--success);
          background: rgba(50, 205, 50, 0.05);
        }

        .step-number {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          background: var(--border);
          border-radius: 50%;
          color: var(--fg);
          font-weight: 600;
        }

        .progress-step.active .step-number {
          background: var(--primary);
          color: var(--bg);
        }

        .progress-step.completed .step-number {
          background: var(--success);
          color: white;
        }

        .step-info {
          flex: 1;
        }

        .step-title {
          font-weight: 600;
          color: var(--fg);
          margin-bottom: 4px;
        }

        .step-description {
          font-size: 0.875rem;
          color: var(--muted);
        }

        .onboarding-content {
          background: var(--card);
          border-radius: 16px;
          padding: 40px;
          border: 1px solid var(--border);
        }

        .step-content {
          text-align: center;
          margin-bottom: 40px;
        }

        .step-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 80px;
          height: 80px;
          background: rgba(255, 215, 0, 0.1);
          border-radius: 50%;
          margin: 0 auto 24px;
          color: var(--primary);
        }

        .step-content h2 {
          color: var(--fg);
          margin-bottom: 16px;
        }

        .step-content p {
          color: var(--muted);
          margin-bottom: 32px;
        }

        .onboarding-form {
          max-width: 500px;
          margin: 0 auto;
          text-align: left;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-bottom: 24px;
        }

        .form-group {
          margin-bottom: 24px;
        }

        .form-group label {
          display: block;
          font-weight: 600;
          color: var(--fg);
          margin-bottom: 8px;
        }

        .form-group input,
        .form-group select {
          width: 100%;
          padding: 12px 16px;
          border: 2px solid var(--border);
          border-radius: 8px;
          background: var(--bg);
          color: var(--fg);
          font-size: 1rem;
          transition: border-color 0.2s ease;
        }

        .form-group input:focus,
        .form-group select:focus {
          outline: none;
          border-color: var(--primary);
        }

        .form-group small {
          display: block;
          margin-top: 4px;
          color: var(--muted);
          font-size: 0.875rem;
        }

        .coverage-preview,
        .skills-info {
          background: rgba(255, 215, 0, 0.05);
          border: 1px solid rgba(255, 215, 0, 0.2);
          border-radius: 8px;
          padding: 16px;
          margin-top: 24px;
        }

        .step-navigation {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
        }

        .btn-primary,
        .btn-secondary {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 24px;
          border-radius: 8px;
          font-weight: 600;
          text-decoration: none;
          cursor: pointer;
          border: none;
          transition: all 0.2s ease;
        }

        .btn-primary {
          background: var(--primary);
          color: var(--bg);
        }

        .btn-primary:hover {
          background: var(--primary-hover);
          transform: translateY(-1px);
        }

        .btn-primary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
        }

        .btn-secondary {
          background: var(--card);
          color: var(--fg);
          border: 2px solid var(--border);
        }

        .btn-secondary:hover {
          border-color: var(--primary);
        }

        @media (max-width: 768px) {
          .form-row {
            grid-template-columns: 1fr;
          }

          .progress-bar {
            flex-direction: column;
            align-items: center;
          }

          .progress-step {
            min-width: 280px;
          }

          .onboarding-content {
            padding: 24px 20px;
          }

          .step-navigation {
            flex-direction: column-reverse;
            gap: 12px;
          }

          .btn-primary,
          .btn-secondary {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
}
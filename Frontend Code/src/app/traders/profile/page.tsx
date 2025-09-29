'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface TraderProfile {
  id?: string;
  businessName: string;
  tradingName: string;
  email: string;
  phone: string;
  address: {
    street: string;
    city: string;
    postcode: string;
  };
  serviceAreas: string[];
  services: string[];
  description: string;
  experience: number;
  insurance: {
    provider: string;
    policyNumber: string;
    expiryDate: string;
  };
  certifications: Array<{
    name: string;
    issuer: string;
    expiryDate?: string;
  }>;
  portfolio: Array<{
    title: string;
    description: string;
    imageUrl?: string;
  }>;
}

export default function TraderProfilePage() {
  const [profile, setProfile] = useState<TraderProfile>({
    businessName: '',
    tradingName: '',
    email: '',
    phone: '',
    address: {
      street: '',
      city: 'Manchester',
      postcode: ''
    },
    serviceAreas: ['Manchester City Centre'],
    services: [],
    description: '',
    experience: 0,
    insurance: {
      provider: '',
      policyNumber: '',
      expiryDate: ''
    },
    certifications: [],
    portfolio: []
  });

  const [isLoading, setIsLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  const availableServices = [
    'Plumbing', 'Electrical', 'Roofing', 'Heating', 'Painting & Decorating', 
    'Building & Construction', 'Carpentry', 'Flooring', 'Plastering', 'Tiling'
  ];

  const manchesterAreas = [
    'Manchester City Centre', 'Northern Quarter', 'Didsbury', 'Chorlton', 
    'Withington', 'Fallowfield', 'Rusholme', 'Hulme', 'Moss Side', 'Whalley Range',
    'Old Trafford', 'Salford', 'Eccles', 'Stretford', 'Sale', 'Altrincham'
  ];

  useEffect(() => {
    // Load existing profile data
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setIsLoading(true);
    try {
      // TODO: Replace with actual API call
      // const response = await fetch('/api/trader/profile');
      // const data = await response.json();
      // setProfile(data);
      
      // Simulate loading for now
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setSaveStatus('saving');
    try {
      // TODO: Replace with actual API call
      // await fetch('/api/trader/profile', {
      //   method: 'PUT',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(profile)
      // });
      
      // Simulate save
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (error) {
      console.error('Error saving profile:', error);
      setSaveStatus('error');
    }
  };

  const handleServiceToggle = (service: string) => {
    setProfile(prev => ({
      ...prev,
      services: prev.services.includes(service)
        ? prev.services.filter(s => s !== service)
        : [...prev.services, service]
    }));
  };

  const handleAreaToggle = (area: string) => {
    setProfile(prev => ({
      ...prev,
      serviceAreas: prev.serviceAreas.includes(area)
        ? prev.serviceAreas.filter(a => a !== area)
        : [...prev.serviceAreas, area]
    }));
  };

  if (isLoading) {
    return (
      <div className="container">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="profile-header">
        <h1>Trader Profile</h1>
        <p>Manage your business information and service offerings</p>
        <Link href="/traders/dashboard" className="btn-secondary">
          ← Back to Dashboard
        </Link>
      </div>

      <form className="profile-form" onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
        {/* Business Information */}
        <section className="form-section">
          <h2>Business Information</h2>
          <div className="grid-2">
            <div className="form-group">
              <label htmlFor="businessName">Business Name *</label>
              <input
                id="businessName"
                type="text"
                value={profile.businessName}
                onChange={(e) => setProfile(prev => ({ ...prev, businessName: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="tradingName">Trading Name</label>
              <input
                id="tradingName"
                type="text"
                value={profile.tradingName}
                onChange={(e) => setProfile(prev => ({ ...prev, tradingName: e.target.value }))}
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label htmlFor="email">Email Address *</label>
              <input
                id="email"
                type="email"
                value={profile.email}
                onChange={(e) => setProfile(prev => ({ ...prev, email: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="phone">Phone Number *</label>
              <input
                id="phone"
                type="tel"
                value={profile.phone}
                onChange={(e) => setProfile(prev => ({ ...prev, phone: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description">Business Description</label>
            <textarea
              id="description"
              value={profile.description}
              onChange={(e) => setProfile(prev => ({ ...prev, description: e.target.value }))}
              rows={4}
              placeholder="Tell potential customers about your business, experience, and what makes you stand out..."
            />
          </div>

          <div className="form-group">
            <label htmlFor="experience">Years of Experience</label>
            <input
              id="experience"
              type="number"
              min="0"
              max="50"
              value={profile.experience}
              onChange={(e) => setProfile(prev => ({ ...prev, experience: parseInt(e.target.value) || 0 }))}
            />
          </div>
        </section>

        {/* Services Offered */}
        <section className="form-section">
          <h2>Services Offered</h2>
          <p>Select all services your business provides</p>
          <div className="checkbox-grid">
            {availableServices.map(service => (
              <label key={service} className="checkbox-item">
                <input
                  type="checkbox"
                  checked={profile.services.includes(service)}
                  onChange={() => handleServiceToggle(service)}
                />
                <span>{service}</span>
              </label>
            ))}
          </div>
        </section>

        {/* Service Areas */}
        <section className="form-section">
          <h2>Service Areas</h2>
          <p>Select areas in Greater Manchester where you provide services</p>
          <div className="checkbox-grid">
            {manchesterAreas.map(area => (
              <label key={area} className="checkbox-item">
                <input
                  type="checkbox"
                  checked={profile.serviceAreas.includes(area)}
                  onChange={() => handleAreaToggle(area)}
                />
                <span>{area}</span>
              </label>
            ))}
          </div>
        </section>

        {/* Insurance Information */}
        <section className="form-section">
          <h2>Insurance & Certifications</h2>
          <div className="grid-2">
            <div className="form-group">
              <label htmlFor="insuranceProvider">Insurance Provider</label>
              <input
                id="insuranceProvider"
                type="text"
                value={profile.insurance.provider}
                onChange={(e) => setProfile(prev => ({
                  ...prev,
                  insurance: { ...prev.insurance, provider: e.target.value }
                }))}
              />
            </div>
            <div className="form-group">
              <label htmlFor="policyNumber">Policy Number</label>
              <input
                id="policyNumber"
                type="text"
                value={profile.insurance.policyNumber}
                onChange={(e) => setProfile(prev => ({
                  ...prev,
                  insurance: { ...prev.insurance, policyNumber: e.target.value }
                }))}
              />
            </div>
          </div>
        </section>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saveStatus === 'saving'}>
            {saveStatus === 'saving' ? 'Saving...' : 'Save Profile'}
          </button>
          
          {saveStatus === 'saved' && (
            <div className="save-status success">
              ✅ Profile saved successfully
            </div>
          )}
          
          {saveStatus === 'error' && (
            <div className="save-status error">
              ❌ Error saving profile. Please try again.
            </div>
          )}
        </div>
      </form>

      <style jsx>{`
        .profile-header {
          margin-bottom: 2rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--border-color);
        }

        .profile-form {
          max-width: 800px;
        }

        .form-section {
          margin-bottom: 3rem;
          padding: 2rem;
          background: var(--card-bg);
          border-radius: 8px;
          border: 1px solid var(--border-color);
        }

        .form-section h2 {
          margin-bottom: 1rem;
          color: var(--primary-color);
        }

        .checkbox-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
          margin-top: 1rem;
        }

        .checkbox-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem;
          border: 1px solid var(--border-color);
          border-radius: 4px;
          cursor: pointer;
          transition: background-color 0.2s ease;
        }

        .checkbox-item:hover {
          background-color: var(--hover-bg);
        }

        .checkbox-item input[type="checkbox"] {
          margin: 0;
        }

        .form-actions {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-top: 2rem;
          padding-top: 2rem;
          border-top: 1px solid var(--border-color);
        }

        .save-status {
          padding: 0.5rem 1rem;
          border-radius: 4px;
          font-weight: 500;
        }

        .save-status.success {
          background-color: #d4edda;
          color: #155724;
          border: 1px solid #c3e6cb;
        }

        .save-status.error {
          background-color: #f8d7da;
          color: #721c24;
          border: 1px solid #f5c6cb;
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
      `}</style>
    </div>
  );
}
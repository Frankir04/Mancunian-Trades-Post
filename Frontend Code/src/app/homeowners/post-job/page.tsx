'use client';

import { useState } from 'react';
import Link from 'next/link';

interface JobPost {
  title: string;
  category: string;
  description: string;
  location: {
    address: string;
    postcode: string;
    area: string;
  };
  budget: {
    min: number;
    max: number;
    flexible: boolean;
  };
  urgency: 'low' | 'medium' | 'high' | 'emergency';
  timeline: {
    preferredStart: string;
    deadline?: string;
    flexible: boolean;
  };
  requirements: string[];
  images: File[];
  contactPreference: 'phone' | 'email' | 'both';
  availableFor: {
    viewings: boolean;
    quotes: boolean;
    questions: boolean;
  };
}

const serviceCategories = [
  'Plumbing',
  'Electrical',
  'Roofing',
  'Heating',
  'Painting & Decorating',
  'Building & Construction',
  'Carpentry',
  'Flooring',
  'Plastering',
  'Tiling',
  'Garden & Landscaping',
  'Cleaning Services',
  'Other'
];

const manchesterAreas = [
  'Manchester City Centre',
  'Northern Quarter',
  'Didsbury',
  'Chorlton',
  'Withington',
  'Fallowfield',
  'Rusholme',
  'Hulme',
  'Moss Side',
  'Whalley Range',
  'Old Trafford',
  'Salford',
  'Eccles',
  'Stretford',
  'Sale',
  'Altrincham'
];

export default function HomeownerPostJobPage() {
  const [jobPost, setJobPost] = useState<JobPost>({
    title: '',
    category: '',
    description: '',
    location: {
      address: '',
      postcode: '',
      area: ''
    },
    budget: {
      min: 0,
      max: 0,
      flexible: false
    },
    urgency: 'medium',
    timeline: {
      preferredStart: '',
      deadline: '',
      flexible: true
    },
    requirements: [],
    images: [],
    contactPreference: 'both',
    availableFor: {
      viewings: true,
      quotes: true,
      questions: true
    }
  });

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  const totalSteps = 4;

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // TODO: Replace with actual API call
      // const formData = new FormData();
      // formData.append('jobPost', JSON.stringify(jobPost));
      // jobPost.images.forEach((image, index) => {
      //   formData.append(`image_${index}`, image);
      // });
      // 
      // const response = await fetch('/api/homeowner/jobs', {
      //   method: 'POST',
      //   body: formData
      // });
      
      // Simulate submission
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Redirect to success page or dashboard
      console.log('Job posted successfully:', jobPost);
    } catch (error) {
      console.error('Error posting job:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setJobPost(prev => ({
      ...prev,
      images: [...prev.images, ...files].slice(0, 5) // Limit to 5 images
    }));
  };

  const removeImage = (index: number) => {
    setJobPost(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const addRequirement = (requirement: string) => {
    if (requirement.trim() && !jobPost.requirements.includes(requirement.trim())) {
      setJobPost(prev => ({
        ...prev,
        requirements: [...prev.requirements, requirement.trim()]
      }));
    }
  };

  const removeRequirement = (index: number) => {
    setJobPost(prev => ({
      ...prev,
      requirements: prev.requirements.filter((_, i) => i !== index)
    }));
  };

  const canProceedToNext = () => {
    switch (currentStep) {
      case 1:
        return jobPost.title && jobPost.category && jobPost.description;
      case 2:
        return jobPost.location.postcode && jobPost.location.area;
      case 3:
        return jobPost.budget.max > 0;
      case 4:
        return true;
      default:
        return false;
    }
  };

  if (previewMode) {
    return (
      <div className="container">
        <div className="job-preview">
          <div className="preview-header">
            <h1>Job Post Preview</h1>
            <p>Review your job post before publishing</p>
            <button 
              className="btn-secondary"
              onClick={() => setPreviewMode(false)}
            >
              ← Edit Job Post
            </button>
          </div>

          <div className="preview-content">
            <div className="job-card">
              <div className="job-header">
                <h2>{jobPost.title}</h2>
                <div className="job-meta">
                  <span className="category">{jobPost.category}</span>
                  <span className={`urgency urgency-${jobPost.urgency}`}>
                    {jobPost.urgency.charAt(0).toUpperCase() + jobPost.urgency.slice(1)} Priority
                  </span>
                </div>
              </div>

              <div className="job-details">
                <div className="detail-section">
                  <h3>Description</h3>
                  <p>{jobPost.description}</p>
                </div>

                <div className="detail-section">
                  <h3>Location</h3>
                  <p>{jobPost.location.area}, Manchester {jobPost.location.postcode}</p>
                </div>

                <div className="detail-section">
                  <h3>Budget</h3>
                  <p>
                    £{jobPost.budget.min} - £{jobPost.budget.max}
                    {jobPost.budget.flexible && ' (Flexible)'}
                  </p>
                </div>

                <div className="detail-section">
                  <h3>Timeline</h3>
                  <p>
                    Preferred start: {jobPost.timeline.preferredStart ? new Date(jobPost.timeline.preferredStart).toLocaleDateString() : 'ASAP'}
                    {jobPost.timeline.deadline && (
                      <span> | Deadline: {new Date(jobPost.timeline.deadline).toLocaleDateString()}</span>
                    )}
                    {jobPost.timeline.flexible && ' (Flexible)'}
                  </p>
                </div>

                {jobPost.requirements.length > 0 && (
                  <div className="detail-section">
                    <h3>Requirements</h3>
                    <ul>
                      {jobPost.requirements.map((req, index) => (
                        <li key={index}>{req}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="preview-actions">
                <button 
                  className="btn btn-primary"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Publishing Job...' : 'Publish Job Post'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="job-post-header">
        <h1>Post a Job</h1>
        <p>Tell us about your project and connect with trusted tradespeople</p>
        <Link href="/homeowners/dashboard" className="btn-secondary">
          ← Back to Dashboard
        </Link>
      </div>

      <div className="progress-bar">
        <div className="progress-steps">
          {Array.from({ length: totalSteps }, (_, i) => (
            <div 
              key={i} 
              className={`step ${i + 1 <= currentStep ? 'active' : ''} ${i + 1 < currentStep ? 'completed' : ''}`}
            >
              <div className="step-number">{i + 1}</div>
              <div className="step-label">
                {i === 0 && 'Job Details'}
                {i === 1 && 'Location'}
                {i === 2 && 'Budget & Timeline'}
                {i === 3 && 'Requirements'}
              </div>
            </div>
          ))}
        </div>
        <div className="progress-fill" style={{ width: `${(currentStep / totalSteps) * 100}%` }}></div>
      </div>

      <form className="job-post-form">
        {/* Step 1: Job Details */}
        {currentStep === 1 && (
          <div className="form-step">
            <h2>What work do you need done?</h2>
            
            <div className="form-group">
              <label htmlFor="title">Job Title *</label>
              <input
                id="title"
                type="text"
                value={jobPost.title}
                onChange={(e) => setJobPost(prev => ({ ...prev, title: e.target.value }))}
                placeholder="e.g., Kitchen sink installation, Bathroom tile repair"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="category">Service Category *</label>
              <select
                id="category"
                value={jobPost.category}
                onChange={(e) => setJobPost(prev => ({ ...prev, category: e.target.value }))}
                required
              >
                <option value="">Select a category</option>
                {serviceCategories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="description">Detailed Description *</label>
              <textarea
                id="description"
                value={jobPost.description}
                onChange={(e) => setJobPost(prev => ({ ...prev, description: e.target.value }))}
                rows={6}
                placeholder="Describe your project in detail. Include what needs to be done, any specific requirements, and relevant background information."
                required
              />
              <div className="form-hint">
                Tip: More detail helps tradespeople provide accurate quotes
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="images">Photos (Optional)</label>
              <input
                id="images"
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
              />
              <div className="form-hint">
                Upload up to 5 photos to help tradespeople understand the job
              </div>
              
              {jobPost.images.length > 0 && (
                <div className="image-preview">
                  {jobPost.images.map((image, index) => (
                    <div key={index} className="image-item">
                      <img src={URL.createObjectURL(image)} alt="Job preview" />
                      <button type="button" onClick={() => removeImage(index)}>×</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 2: Location */}
        {currentStep === 2 && (
          <div className="form-step">
            <h2>Where is the job located?</h2>
            
            <div className="form-group">
              <label htmlFor="area">Area *</label>
              <select
                id="area"
                value={jobPost.location.area}
                onChange={(e) => setJobPost(prev => ({ 
                  ...prev, 
                  location: { ...prev.location, area: e.target.value }
                }))}
                required
              >
                <option value="">Select an area</option>
                {manchesterAreas.map(area => (
                  <option key={area} value={area}>{area}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="postcode">Postcode *</label>
              <input
                id="postcode"
                type="text"
                value={jobPost.location.postcode}
                onChange={(e) => setJobPost(prev => ({ 
                  ...prev, 
                  location: { ...prev.location, postcode: e.target.value.toUpperCase() }
                }))}
                placeholder="M1 1AA"
                pattern="[A-Z]{1,2}[0-9]{1,2}[A-Z]?\s?[0-9][A-Z]{2}"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="address">Full Address (Optional)</label>
              <input
                id="address"
                type="text"
                value={jobPost.location.address}
                onChange={(e) => setJobPost(prev => ({ 
                  ...prev, 
                  location: { ...prev.location, address: e.target.value }
                }))}
                placeholder="Street address (shown only to selected tradespeople)"
              />
              <div className="form-hint">
                Full address will only be shared with tradespeople you choose to contact
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Budget & Timeline */}
        {currentStep === 3 && (
          <div className="form-step">
            <h2>Budget and Timeline</h2>
            
            <div className="form-group">
              <label>Budget Range *</label>
              <div className="budget-inputs">
                <div className="budget-input">
                  <label htmlFor="budgetMin">Minimum £</label>
                  <input
                    id="budgetMin"
                    type="number"
                    min="0"
                    value={jobPost.budget.min}
                    onChange={(e) => setJobPost(prev => ({ 
                      ...prev, 
                      budget: { ...prev.budget, min: parseInt(e.target.value) || 0 }
                    }))}
                  />
                </div>
                <div className="budget-input">
                  <label htmlFor="budgetMax">Maximum £</label>
                  <input
                    id="budgetMax"
                    type="number"
                    min="0"
                    value={jobPost.budget.max}
                    onChange={(e) => setJobPost(prev => ({ 
                      ...prev, 
                      budget: { ...prev.budget, max: parseInt(e.target.value) || 0 }
                    }))}
                    required
                  />
                </div>
              </div>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={jobPost.budget.flexible}
                  onChange={(e) => setJobPost(prev => ({ 
                    ...prev, 
                    budget: { ...prev.budget, flexible: e.target.checked }
                  }))}
                />
                Budget is flexible for the right tradesperson
              </label>
            </div>

            <div className="form-group">
              <label htmlFor="urgency">Job Urgency</label>
              <select
                id="urgency"
                value={jobPost.urgency}
                onChange={(e) => setJobPost(prev => ({ ...prev, urgency: e.target.value as any }))}
              >
                <option value="low">Low - Can wait a few weeks</option>
                <option value="medium">Medium - Within 1-2 weeks</option>
                <option value="high">High - Within a few days</option>
                <option value="emergency">Emergency - ASAP/Same day</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="preferredStart">Preferred Start Date</label>
              <input
                id="preferredStart"
                type="date"
                value={jobPost.timeline.preferredStart}
                onChange={(e) => setJobPost(prev => ({ 
                  ...prev, 
                  timeline: { ...prev.timeline, preferredStart: e.target.value }
                }))}
              />
            </div>

            <div className="form-group">
              <label htmlFor="deadline">Completion Deadline (Optional)</label>
              <input
                id="deadline"
                type="date"
                value={jobPost.timeline.deadline}
                onChange={(e) => setJobPost(prev => ({ 
                  ...prev, 
                  timeline: { ...prev.timeline, deadline: e.target.value }
                }))}
              />
            </div>

            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={jobPost.timeline.flexible}
                onChange={(e) => setJobPost(prev => ({ 
                  ...prev, 
                  timeline: { ...prev.timeline, flexible: e.target.checked }
                }))}
              />
              Timeline is flexible
            </label>
          </div>
        )}

        {/* Step 4: Requirements */}
        {currentStep === 4 && (
          <div className="form-step">
            <h2>Additional Requirements</h2>
            
            <div className="form-group">
              <label>Special Requirements</label>
              <div className="requirements-input">
                <input
                  type="text"
                  placeholder="e.g., Insurance required, References needed, Weekend work"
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
              
              {jobPost.requirements.length > 0 && (
                <div className="requirements-list">
                  {jobPost.requirements.map((req, index) => (
                    <div key={index} className="requirement-item">
                      {req}
                      <button type="button" onClick={() => removeRequirement(index)}>×</button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Contact Preference</label>
              <div className="radio-group">
                <label className="radio-label">
                  <input
                    type="radio"
                    value="phone"
                    checked={jobPost.contactPreference === 'phone'}
                    onChange={(e) => setJobPost(prev => ({ ...prev, contactPreference: e.target.value as any }))}
                  />
                  Phone calls preferred
                </label>
                <label className="radio-label">
                  <input
                    type="radio"
                    value="email"
                    checked={jobPost.contactPreference === 'email'}
                    onChange={(e) => setJobPost(prev => ({ ...prev, contactPreference: e.target.value as any }))}
                  />
                  Email contact preferred
                </label>
                <label className="radio-label">
                  <input
                    type="radio"
                    value="both"
                    checked={jobPost.contactPreference === 'both'}
                    onChange={(e) => setJobPost(prev => ({ ...prev, contactPreference: e.target.value as any }))}
                  />
                  Either phone or email
                </label>
              </div>
            </div>

            <div className="form-group">
              <label>Availability</label>
              <div className="checkbox-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={jobPost.availableFor.viewings}
                    onChange={(e) => setJobPost(prev => ({ 
                      ...prev, 
                      availableFor: { ...prev.availableFor, viewings: e.target.checked }
                    }))}
                  />
                  Available for site visits/viewings
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={jobPost.availableFor.quotes}
                    onChange={(e) => setJobPost(prev => ({ 
                      ...prev, 
                      availableFor: { ...prev.availableFor, quotes: e.target.checked }
                    }))}
                  />
                  Accepting detailed quotes
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={jobPost.availableFor.questions}
                    onChange={(e) => setJobPost(prev => ({ 
                      ...prev, 
                      availableFor: { ...prev.availableFor, questions: e.target.checked }
                    }))}
                  />
                  Open to questions about the project
                </label>
              </div>
            </div>
          </div>
        )}

        <div className="form-navigation">
          {currentStep > 1 && (
            <button 
              type="button"
              className="btn-secondary"
              onClick={() => setCurrentStep(prev => prev - 1)}
            >
              ← Previous
            </button>
          )}
          
          {currentStep < totalSteps && (
            <button 
              type="button"
              className="btn"
              onClick={() => setCurrentStep(prev => prev + 1)}
              disabled={!canProceedToNext()}
            >
              Next →
            </button>
          )}
          
          {currentStep === totalSteps && (
            <button 
              type="button"
              className="btn btn-primary"
              onClick={() => setPreviewMode(true)}
            >
              Preview & Publish
            </button>
          )}
        </div>
      </form>

      <style jsx>{`
        .job-post-header {
          margin-bottom: 2rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--border-color);
        }

        .progress-bar {
          position: relative;
          margin-bottom: 3rem;
          padding: 2rem 0;
        }

        .progress-steps {
          display: flex;
          justify-content: space-between;
          position: relative;
          z-index: 2;
        }

        .step {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          flex: 1;
        }

        .step-number {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: var(--border-color);
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          transition: all 0.3s ease;
        }

        .step.active .step-number {
          background: var(--primary-color);
          color: white;
        }

        .step.completed .step-number {
          background: var(--success-color);
          color: white;
        }

        .step-label {
          font-size: 0.875rem;
          text-align: center;
          color: var(--text-secondary);
        }

        .step.active .step-label {
          color: var(--primary-color);
          font-weight: 500;
        }

        .progress-fill {
          position: absolute;
          top: 50%;
          left: 0;
          height: 4px;
          background: var(--primary-color);
          transition: width 0.3s ease;
          z-index: 1;
          transform: translateY(-50%);
        }

        .job-post-form {
          max-width: 600px;
          margin: 0 auto;
        }

        .form-step {
          min-height: 400px;
        }

        .form-step h2 {
          margin-bottom: 2rem;
          color: var(--primary-color);
        }

        .form-hint {
          font-size: 0.875rem;
          color: var(--text-secondary);
          margin-top: 0.25rem;
        }

        .budget-inputs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .budget-input label {
          display: block;
          margin-bottom: 0.25rem;
          font-size: 0.875rem;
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
          font-size: 1rem;
          cursor: pointer;
          padding: 0;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .requirement-item button:hover {
          background: rgba(255, 255, 255, 0.2);
        }

        .radio-group, .checkbox-group {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .radio-label, .checkbox-label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
        }

        .image-preview {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
          gap: 1rem;
          margin-top: 1rem;
        }

        .image-item {
          position: relative;
          aspect-ratio: 1;
          border-radius: 8px;
          overflow: hidden;
          border: 1px solid var(--border-color);
        }

        .image-item img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .image-item button {
          position: absolute;
          top: 4px;
          right: 4px;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: rgba(0, 0, 0, 0.7);
          color: white;
          border: none;
          cursor: pointer;
          font-size: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .form-navigation {
          display: flex;
          justify-content: space-between;
          margin-top: 3rem;
          padding-top: 2rem;
          border-top: 1px solid var(--border-color);
        }

        .form-navigation button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .job-preview {
          max-width: 800px;
          margin: 0 auto;
        }

        .preview-header {
          margin-bottom: 2rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--border-color);
        }

        .job-card {
          background: var(--card-bg);
          border: 1px solid var(--border-color);
          border-radius: 8px;
          padding: 2rem;
        }

        .job-header {
          margin-bottom: 2rem;
        }

        .job-header h2 {
          margin: 0 0 0.5rem 0;
          color: var(--primary-color);
        }

        .job-meta {
          display: flex;
          gap: 1rem;
          align-items: center;
        }

        .category {
          background: var(--hover-bg);
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
          font-size: 0.875rem;
        }

        .urgency {
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
          font-size: 0.875rem;
          font-weight: 600;
        }

        .urgency-low { background: #e3f2fd; color: #1565c0; }
        .urgency-medium { background: #fff3e0; color: #f57c00; }
        .urgency-high { background: #ffebee; color: #c62828; }
        .urgency-emergency { background: #f3e5f5; color: #7b1fa2; }

        .detail-section {
          margin-bottom: 1.5rem;
        }

        .detail-section h3 {
          margin: 0 0 0.5rem 0;
          color: var(--primary-color);
          font-size: 1rem;
        }

        .detail-section p {
          margin: 0;
          color: var(--text-secondary);
        }

        .detail-section ul {
          margin: 0.5rem 0 0 1rem;
          padding: 0;
        }

        .preview-actions {
          margin-top: 2rem;
          padding-top: 2rem;
          border-top: 1px solid var(--border-color);
          text-align: center;
        }

        @media (max-width: 768px) {
          .progress-steps {
            flex-direction: column;
            gap: 1rem;
          }

          .step {
            flex-direction: row;
            justify-content: flex-start;
          }

          .budget-inputs {
            grid-template-columns: 1fr;
          }

          .form-navigation {
            flex-direction: column;
            gap: 1rem;
          }

          .job-meta {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </div>
  );
}
'use client';

import { useState } from 'react';
import { Button } from './ui/Button';
import { FormField, Input, Select, Textarea, validateRequired, validateEmail } from './ui/Forms';
import { ErrorBoundary, useErrorHandler } from './ui/ErrorBoundary';

interface JobFormData {
  trade: string;
  description: string;
  address: string;
  urgency: 'low' | 'medium' | 'high';
  budget: string;
  contactEmail: string;
}

interface JobFormErrors {
  trade?: string;
  description?: string;
  address?: string;
  urgency?: string;
  budget?: string;
  contactEmail?: string;
  general?: string;
}

const TRADE_OPTIONS = [
  { value: 'plumbing', label: 'Plumbing' },
  { value: 'electrical', label: 'Electrical' },
  { value: 'heating', label: 'Heating & Gas' },
  { value: 'painting', label: 'Painting & Decorating' },
  { value: 'carpentry', label: 'Carpentry' },
  { value: 'roofing', label: 'Roofing' },
  { value: 'gardening', label: 'Gardening & Landscaping' },
  { value: 'cleaning', label: 'Cleaning' },
  { value: 'other', label: 'Other' }
];

const URGENCY_OPTIONS = [
  { value: 'low', label: 'Within a week', description: 'No rush, flexible timing' },
  { value: 'medium', label: 'Within 2-3 days', description: 'Fairly urgent' },
  { value: 'high', label: 'ASAP/Emergency', description: 'Urgent repair needed' }
];

export default function EnhancedJobQuickStart() {
  const [formData, setFormData] = useState<JobFormData>({
    trade: 'plumbing',
    description: '',
    address: '',
    urgency: 'medium',
    budget: '',
    contactEmail: ''
  });
  
  const [errors, setErrors] = useState<JobFormErrors>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const handleError = useErrorHandler();

  const updateField = (field: keyof JobFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: JobFormErrors = {};

    newErrors.trade = validateRequired(formData.trade, 'Trade') || undefined;
    newErrors.description = validateRequired(formData.description, 'Description') || undefined;
    newErrors.address = validateRequired(formData.address, 'Address') || undefined;
    newErrors.urgency = validateRequired(formData.urgency, 'Urgency') || undefined;
    newErrors.contactEmail = validateEmail(formData.contactEmail) || undefined;

    // Budget validation (optional but if provided, should be reasonable)
    if (formData.budget) {
      const budgetNum = parseFloat(formData.budget.replace(/[£,]/g, ''));
      if (isNaN(budgetNum) || budgetNum < 10 || budgetNum > 50000) {
        newErrors.budget = 'Please enter a reasonable budget (£10 - £50,000)';
      }
    }

    // Description length validation
    if (formData.description && formData.description.length < 10) {
      newErrors.description = 'Please provide more details (at least 10 characters)';
    }

    // Filter out null/undefined errors
    const filteredErrors = Object.entries(newErrors).reduce((acc, [key, value]) => {
      if (value) acc[key as keyof JobFormErrors] = value;
      return acc;
    }, {} as JobFormErrors);

    setErrors(filteredErrors);
    return Object.keys(filteredErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      // Track validation error
      if (typeof window !== 'undefined' && window.plausible) {
        window.plausible('job_validation_error', {
          props: { 
            trade: formData.trade,
            errorFields: Object.keys(errors).join(',')
          }
        });
      }
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      // Track job post attempt
      if (typeof window !== 'undefined' && window.plausible) {
        window.plausible('job_post_attempt', {
          props: { 
            trade: formData.trade, 
            urgency: formData.urgency,
            hasBudget: Boolean(formData.budget),
            hasDescription: Boolean(formData.description)
          }
        });
      }

      const response = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          budget: formData.budget ? parseFloat(formData.budget.replace(/[£,]/g, '')) : null
        })
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 429) {
          setErrors({ general: 'Too many requests. Please wait a moment before trying again.' });
        } else if (response.status === 400) {
          setErrors({ general: result.message || 'Please check your information and try again.' });
        } else {
          setErrors({ general: result.error || 'Failed to create job. Please try again.' });
        }
        return;
      }

      // Track successful job post
      if (typeof window !== 'undefined' && window.plausible) {
        window.plausible('job_post_success', {
          props: { 
            trade: formData.trade, 
            jobId: result.job?.id || result.id,
            urgency: formData.urgency
          }
        });
      }

      setSuccess(true);

      // Redirect after a brief success message
      setTimeout(() => {
        window.location.href = `/homeowners/jobs/${result.job?.id || result.id}`;
      }, 2000);

    } catch (error: any) {
      handleError(error, 'JobQuickStart');
      
      // Track job post error
      if (typeof window !== 'undefined' && window.plausible) {
        window.plausible('job_post_error', {
          props: { 
            trade: formData.trade, 
            error: error?.message || 'network_error'
          }
        });
      }

      setErrors({ 
        general: 'Network error. Please check your connection and try again.' 
      });
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="card p-6 text-center">
        <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-green-900 dark:text-green-100 mb-2">
          Job Posted Successfully!
        </h3>
        <p className="text-green-700 dark:text-green-300 mb-4">
          We&apos;re finding the best traders for your {formData.trade} job. Redirecting to your job page...
        </p>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="card p-6">
        <div className="mb-6">
          <h3 className="text-xl font-semibold mb-2">Post a Job & Get Matched</h3>
          <p className="text-gray-600 dark:text-gray-400">
            Tell us about your project and we&apos;ll connect you with verified local tradespeople.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField label="Type of Work" required error={errors.trade}>
              <Select
                value={formData.trade}
                onChange={(e) => updateField('trade', e.target.value)}
                error={!!errors.trade}
                placeholder="Select trade type"
              >
                {TRADE_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField label="Urgency" required error={errors.urgency}>
              <Select
                value={formData.urgency}
                onChange={(e) => updateField('urgency', e.target.value)}
                error={!!errors.urgency}
              >
                {URGENCY_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>

          <FormField 
            label="Job Description" 
            required 
            error={errors.description}
            hint="Describe what needs to be done, any specific requirements, and current issues"
          >
            <Textarea
              value={formData.description}
              onChange={(e) => updateField('description', e.target.value)}
              error={!!errors.description}
              placeholder="e.g., Fix leaking kitchen tap, replace washers, check water pressure..."
              rows={4}
            />
          </FormField>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField 
              label="Location" 
              required 
              error={errors.address}
              hint="Area, postcode, or approximate location"
            >
              <Input
                type="text"
                value={formData.address}
                onChange={(e) => updateField('address', e.target.value)}
                error={!!errors.address}
                placeholder="e.g., Manchester M1, Salford, etc."
              />
            </FormField>

            <FormField 
              label="Budget (Optional)" 
              error={errors.budget}
              hint="Approximate budget helps match you with suitable traders"
            >
              <Input
                type="text"
                value={formData.budget}
                onChange={(e) => updateField('budget', e.target.value)}
                error={!!errors.budget}
                placeholder="e.g., £100, £500-1000"
              />
            </FormField>
          </div>

          <FormField 
            label="Contact Email" 
            required 
            error={errors.contactEmail}
            hint="We'll send updates about your job to this email"
          >
            <Input
              type="email"
              value={formData.contactEmail}
              onChange={(e) => updateField('contactEmail', e.target.value)}
              error={!!errors.contactEmail}
              placeholder="your@email.com"
            />
          </FormField>

          {errors.general && (
            <div 
              className="p-4 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-md"
              role="alert"
            >
              <div className="flex items-start">
                <svg className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-sm text-red-700 dark:text-red-300">{errors.general}</p>
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <Button
              type="submit"
              size="large"
              loading={loading}
              loadingText="Posting Job..."
              className="w-full md:w-auto"
              disabled={loading}
            >
              Post Job & Get Matches
            </Button>
          </div>
        </form>

        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-md">
          <div className="flex items-start">
            <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="text-sm text-blue-700 dark:text-blue-300">
              <p className="font-medium mb-1">What happens next?</p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>We&apos;ll match you with up to 3 verified local traders</li>
                <li>Receive quotes and profiles within 24 hours</li>
                <li>Compare reviews, prices, and availability</li>
                <li>Choose your preferred trader and book the job</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}
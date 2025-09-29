'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { 
  CreditCardIcon, 
  CheckIcon, 
  ShieldCheckIcon,
  LockClosedIcon,
  ArrowLeftIcon
} from '@heroicons/react/24/solid'

interface PaymentMethod {
  id: string
  type: 'card'
  card?: {
    brand: string
    last4: string
    exp_month: number
    exp_year: number
  }
}

function SubscriptionSignup() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')

  // Get plan and billing from URL params
  const selectedPlan = (searchParams ? searchParams.get('plan') : null) || 'professional'
  const billingCycle = (searchParams ? searchParams.get('billing') : null) || 'monthly'

  // Form data
  const [formData, setFormData] = useState({
    // Personal Information
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    
    // Business Information  
    businessName: '',
    tradingName: '',
    businessType: 'sole_trader',
    yearsTrading: '',
    employeeCount: '1',
    annualTurnover: '',
    
    // Services
    primaryTrade: '',
    serviceAreas: [] as string[],
    specializations: [] as string[],
    
    // Payment
    paymentMethod: null as PaymentMethod | null,
    acceptTerms: false,
    marketingConsent: false,
    
    // Trial
    useTrial: true
  })

  const planDetails = {
    starter: {
      name: 'Starter',
      monthlyPrice: 29,
      yearlyPrice: 290,
      features: ['Up to 10 leads/month', 'Basic profile', 'Email support', 'Mobile app access']
    },
    professional: {
      name: 'Professional',
      monthlyPrice: 79,
      yearlyPrice: 790,
      features: ['Up to 50 leads/month', 'Priority placement', 'Phone support', 'Advanced analytics']
    },
    premium: {
      name: 'Premium Elite', 
      monthlyPrice: 149,
      yearlyPrice: 1490,
      features: ['Unlimited leads', 'Top placement', '24/7 support', 'Business optimization']
    }
  }

  const currentPlan = planDetails[selectedPlan as keyof typeof planDetails]
  const price = billingCycle === 'yearly' ? Math.round(currentPlan.yearlyPrice / 12) : currentPlan.monthlyPrice
  const savings = billingCycle === 'yearly' ? (currentPlan.monthlyPrice * 12) - currentPlan.yearlyPrice : 0

  const tradeOptions = [
    'Plumbing', 'Electrical', 'Heating/Gas', 'Building/Construction',
    'Painting/Decorating', 'Roofing', 'Carpentry', 'Tiling',
    'Gardening/Landscaping', 'Cleaning', 'Handyman Services'
  ]

  const areaOptions = [
    'Manchester City Centre', 'Chorlton', 'Didsbury', 'Fallowfield',
    'Withington', 'Rusholme', 'Hulme', 'Ancoats', 'Northern Quarter',
    'Salford', 'Stretford', 'Old Trafford', 'Altrincham'
  ]

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleArrayChange = (field: string, value: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: checked 
        ? [...prev[field as keyof typeof prev] as string[], value]
        : (prev[field as keyof typeof prev] as string[]).filter(item => item !== value)
    }))
  }

  const validateStep = (stepNumber: number): boolean => {
    switch (stepNumber) {
      case 1:
        return !!(formData.firstName && formData.lastName && formData.email && formData.phone)
      case 2:
        return !!(formData.businessName && formData.primaryTrade && formData.serviceAreas.length > 0)
      case 3:
        return formData.acceptTerms && !!formData.paymentMethod
      default:
        return false
    }
  }

  const nextStep = () => {
    if (validateStep(step)) {
      setStep(prev => prev + 1)
      setError('')
    } else {
      setError('Please fill in all required fields')
    }
  }

  const prevStep = () => {
    setStep(prev => prev - 1)
    setError('')
  }

  const handleSubmit = async () => {
    if (!validateStep(3)) {
      setError('Please complete all required fields')
      return
    }

    setLoading(true)
    try {
      // Create subscription via API
      const response = await fetch('/api/subscriptions/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trader_id: `trader_${Date.now()}`,
          tier: selectedPlan,
          billing_cycle: billingCycle,
          email: formData.email,
          payment_method_id: formData.paymentMethod?.id,
          trial_days: formData.useTrial ? 7 : 0,
          trader_info: {
            name: `${formData.firstName} ${formData.lastName}`,
            business_name: formData.businessName,
            phone: formData.phone,
            primary_trade: formData.primaryTrade,
            service_areas: formData.serviceAreas,
            years_trading: formData.yearsTrading,
            employee_count: formData.employeeCount
          }
        })
      })

      if (response.ok) {
        const result = await response.json()
        router.push(`/subscription/success?subscription_id=${result.subscription.id}`)
      } else {
        const error = await response.json()
        setError(error.message || 'Subscription creation failed')
      }
    } catch (err) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <Link 
            href="/subscription"
            className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-4"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-1" />
            Back to Plans
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Start Your {currentPlan.name} Subscription
          </h1>
          <p className="text-gray-600">
            {formData.useTrial ? '7-day free trial, then ' : ''}
            £{price}/month {billingCycle === 'yearly' && `(billed £${currentPlan.yearlyPrice} annually)`}
          </p>
          {savings > 0 && (
            <p className="text-green-600 font-semibold">Save £{savings} per year!</p>
          )}
        </div>

        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-8">
            {[1, 2, 3].map((stepNum) => (
              <div key={stepNum} className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                  step >= stepNum 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  {step > stepNum ? <CheckIcon className="h-6 w-6" /> : stepNum}
                </div>
                <span className={`ml-2 text-sm font-medium ${
                  step >= stepNum ? 'text-blue-600' : 'text-gray-500'
                }`}>
                  {stepNum === 1 && 'Personal Info'}
                  {stepNum === 2 && 'Business Details'}
                  {stepNum === 3 && 'Payment Setup'}
                </span>
                {stepNum < 3 && <div className="w-16 h-1 bg-gray-200 ml-4" />}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {/* Step 1: Personal Information */}
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Personal Information</h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    First Name *
                  </label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="John"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Smith"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="john.smith@email.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="07123 456789"
                />
              </div>
            </div>
          )}

          {/* Step 2: Business Information */}
          {step === 2 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Business Information</h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Business Name *
                </label>
                <input
                  type="text"
                  value={formData.businessName}
                  onChange={(e) => handleInputChange('businessName', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Smith Plumbing Services"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Primary Trade *
                </label>
                <select
                  value={formData.primaryTrade}
                  onChange={(e) => handleInputChange('primaryTrade', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select your main trade</option>
                  {tradeOptions.map(trade => (
                    <option key={trade} value={trade}>{trade}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Service Areas * (Select all that apply)
                </label>
                <div className="grid md:grid-cols-2 gap-3 max-h-60 overflow-y-auto">
                  {areaOptions.map(area => (
                    <label key={area} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.serviceAreas.includes(area)}
                        onChange={(e) => handleArrayChange('serviceAreas', area, e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{area}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Years Trading
                  </label>
                  <select
                    value={formData.yearsTrading}
                    onChange={(e) => handleInputChange('yearsTrading', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select years</option>
                    <option value="0-1">Less than 1 year</option>
                    <option value="1-2">1-2 years</option>
                    <option value="3-5">3-5 years</option>
                    <option value="6-10">6-10 years</option>
                    <option value="10+">More than 10 years</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Number of Employees
                  </label>
                  <select
                    value={formData.employeeCount}
                    onChange={(e) => handleInputChange('employeeCount', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="1">Just me</option>
                    <option value="2-5">2-5 employees</option>
                    <option value="6-10">6-10 employees</option>
                    <option value="11+">11+ employees</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Payment Setup */}
          {step === 3 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Payment & Terms</h2>

              {/* Trial Toggle */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={formData.useTrial}
                    onChange={(e) => handleInputChange('useTrial', e.target.checked)}
                    className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                  />
                  <div>
                    <span className="font-medium text-green-700">Start with 7-day free trial</span>
                    <p className="text-sm text-green-600">
                      Try all features risk-free. Cancel anytime during trial.
                    </p>
                  </div>
                </label>
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Payment Method *
                </label>
                <div className="border border-gray-300 rounded-lg p-4">
                  <div className="flex items-center space-x-3 mb-4">
                    <CreditCardIcon className="h-6 w-6 text-gray-400" />
                    <span className="text-gray-700">Credit or Debit Card</span>
                    <div className="flex space-x-2 ml-auto">
                      <img src="/visa.png" alt="Visa" className="h-6" />
                      <img src="/mastercard.png" alt="Mastercard" className="h-6" />
                    </div>
                  </div>
                  
                  {/* Stripe Elements would go here in production */}
                  <div className="space-y-3">
                    <input
                      type="text"
                      placeholder="1234 5678 9012 3456"
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="MM/YY"
                        className="px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        placeholder="CVC"
                        className="px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Terms & Conditions */}
              <div className="space-y-4">
                <label className="flex items-start space-x-3">
                  <input
                    type="checkbox"
                    checked={formData.acceptTerms}
                    onChange={(e) => handleInputChange('acceptTerms', e.target.checked)}
                    className="mt-1 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    required
                  />
                  <div className="text-sm">
                    <span className="text-gray-700">
                      I accept the{' '}
                      <Link href="/terms" className="text-blue-600 hover:underline">
                        Terms of Service
                      </Link>
                      {' '}and{' '}
                      <Link href="/privacy" className="text-blue-600 hover:underline">
                        Privacy Policy
                      </Link>
                    </span>
                  </div>
                </label>

                <label className="flex items-start space-x-3">
                  <input
                    type="checkbox"
                    checked={formData.marketingConsent}
                    onChange={(e) => handleInputChange('marketingConsent', e.target.checked)}
                    className="mt-1 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">
                    I would like to receive marketing emails about new features and promotions (optional)
                  </span>
                </label>
              </div>

              {/* Security Notice */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <LockClosedIcon className="h-5 w-5 text-blue-600" />
                  <ShieldCheckIcon className="h-5 w-5 text-blue-600" />
                  <span className="text-sm font-medium text-blue-700">
                    Secure payment processing by Stripe
                  </span>
                </div>
                <p className="text-xs text-blue-600 mt-1">
                  Your payment information is encrypted and secure. We never store your card details.
                </p>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
            {step > 1 ? (
              <button
                onClick={prevStep}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Previous
              </button>
            ) : (
              <div></div>
            )}

            {step < 3 ? (
              <button
                onClick={nextStep}
                className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
              >
                Continue
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading || !validateStep(3)}
                className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold"
              >
                {loading ? 'Processing...' : formData.useTrial ? 'Start Free Trial' : 'Subscribe Now'}
              </button>
            )}
          </div>

          {/* Plan Summary */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-2">Subscription Summary</h3>
            <div className="text-sm text-gray-700 space-y-1">
              <p><strong>Plan:</strong> {currentPlan.name}</p>
              <p><strong>Billing:</strong> {billingCycle === 'yearly' ? 'Annual' : 'Monthly'} (£{price}/month)</p>
              {formData.useTrial && <p><strong>Trial:</strong> 7 days free</p>}
              <p><strong>Features:</strong> {currentPlan.features.join(', ')}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Wrap in Suspense for useSearchParams
export default function SuspenseWrappedSignup() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SubscriptionSignup />
    </Suspense>
  )
}
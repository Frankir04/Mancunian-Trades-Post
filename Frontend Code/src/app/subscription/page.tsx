'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CheckIcon, StarIcon, ShieldCheckIcon, TrophyIcon, CreditCardIcon } from '@heroicons/react/24/solid'

export default function TraderSubscriptionPlans() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly')
  const [selectedPlan, setSelectedPlan] = useState<string>('')

  const subscriptionTiers = [
    {
      id: 'starter',
      name: 'Starter',
      tagline: 'Perfect for new traders getting started',
      monthlyPrice: 29,
      yearlyPrice: 290,
      yearlyDiscount: 17,
      color: 'from-blue-500 to-blue-600',
      borderColor: 'border-blue-200',
      popular: false,
      features: [
        'Professional trader profile with photo gallery',
        'Up to 10 verified leads per month',
        '24-hour lead response guarantee',
        'Basic job management dashboard',
        'Customer review management system',
        'Mobile app access (iOS & Android)',
        'Email support (48-hour response)',
        'Insurance verification badge',
        'Basic project photo uploads (up to 20)',
        'Customer communication portal',
        'Standard listing in search results',
        'Weekly performance reports'
      ],
      limitations: [
        'No priority placement in search',
        'Limited to 3 trade categories',
        'Basic analytics only',
        'No video consultation booking'
      ],
      targetAudience: 'Solo traders, part-time professionals, new businesses',
      estimatedROI: '3-5x monthly investment',
      avgJobsPerMonth: '8-15 jobs',
      avgJobValue: '£150-350 per job',
      totalMonthlyEarnings: '£1,200-5,250',
      paybackPeriod: '1-2 jobs per month'
    },
    {
      id: 'professional',
      name: 'Professional',
      tagline: 'Most popular for established trade businesses',
      monthlyPrice: 79,
      yearlyPrice: 790,
      yearlyDiscount: 17,
      color: 'from-amber-500 to-orange-500',
      borderColor: 'border-amber-200',
      popular: true,
      features: [
        'Priority placement in all search results',
        'Up to 50 verified leads per month',
        'Instant lead notifications (SMS + Email + Push)',
        'AI-powered job matching & recommendations',
        'Advanced analytics & market insights',
        'Professional quote builder with templates',
        'Multi-service category access (up to 8)',
        'Enhanced insurance verification with badges',
        'Video consultation booking system',
        'Phone support during business hours',
        'Marketing toolkit & social media assets',
        'Competitor analysis reports',
        'Customer relationship management (CRM)',
        'Unlimited project photo uploads',
        'Before/after showcase galleries',
        'Customer feedback automation',
        'Lead scoring and quality metrics',
        'Integration with accounting software'
      ],
      limitations: [
        'Support available business hours only'
      ],
      targetAudience: 'Established traders, growing businesses, small teams',
      estimatedROI: '5-8x monthly investment',
      avgJobsPerMonth: '25-45 jobs',
      avgJobValue: '£200-600 per job',
      totalMonthlyEarnings: '£5,000-27,000',
      paybackPeriod: 'Less than 1 job per month'
    },
    {
      id: 'premium',
      name: 'Premium Elite',
      tagline: 'Complete business solution for market leaders',
      monthlyPrice: 149,
      yearlyPrice: 1490,
      yearlyDiscount: 17,
      color: 'from-purple-600 to-indigo-600',
      borderColor: 'border-purple-200',
      popular: false,
      features: [
        'Exclusive top placement & featured listings',
        'Unlimited verified leads',
        'Dedicated account manager',
        'Advanced AI business optimization',
        'Complete market domination tools',
        'White-glove customer onboarding',
        'All trade categories access',
        'Premium insurance partnerships with discounts',
        'Advanced video consultation suite',
        '24/7 priority phone & chat support',
        'Custom marketing campaigns',
        'Detailed ROI and profit analysis',
        'Team management & multi-user access',
        'API access for business integrations',
        'Custom branded customer portal',
        'Advanced scheduling & calendar sync',
        'Automatic invoice generation',
        'Equipment rental platform access',
        'Bulk material purchasing discounts',
        'Business coaching & growth consultation'
      ],
      limitations: [],
      targetAudience: 'Large contractors, established companies, multi-trade businesses',
      estimatedROI: '8-15x monthly investment',
      avgJobsPerMonth: '50+ jobs',
      avgJobValue: '£300-1,200 per job',
      totalMonthlyEarnings: '£15,000-60,000+',
      paybackPeriod: 'Pays for itself in first job'
    }
  ]

  const getPrice = (tier: any) => {
    return billingCycle === 'monthly' ? tier.monthlyPrice : Math.round(tier.yearlyPrice / 12)
  }

  const getAnnualSavings = (tier: any) => {
    return (tier.monthlyPrice * 12) - tier.yearlyPrice
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <TrophyIcon className="h-16 w-16 text-amber-500" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Trader Subscription Plans
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Choose the perfect plan to grow your trade business in Manchester. 
            All plans include full legal compliance, insurance verification, and our satisfaction guarantee.
          </p>
          
          {/* Billing Toggle */}
          <div className="flex items-center justify-center mb-8">
            <span className={`mr-3 text-sm font-medium ${billingCycle === 'monthly' ? 'text-gray-900' : 'text-gray-500'}`}>
              Monthly
            </span>
            <button
              onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                billingCycle === 'yearly' ? 'bg-blue-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  billingCycle === 'yearly' ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <span className={`ml-3 text-sm font-medium ${billingCycle === 'yearly' ? 'text-gray-900' : 'text-gray-500'}`}>
              Yearly
            </span>
            {billingCycle === 'yearly' && (
              <span className="ml-2 inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                Save 17%
              </span>
            )}
          </div>
        </div>

        {/* Subscription Plans */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          {subscriptionTiers.map((tier, index) => (
            <div
              key={tier.id}
              className={`relative rounded-2xl border-2 bg-white p-8 shadow-lg transition-all duration-300 hover:shadow-xl ${
                tier.popular 
                  ? 'border-amber-300 ring-2 ring-amber-200 scale-105' 
                  : tier.borderColor
              } ${
                selectedPlan === tier.id ? 'ring-4 ring-blue-300' : ''
              }`}
            >
              {tier.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="inline-flex items-center rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-1 text-sm font-semibold text-white shadow-lg">
                    <StarIcon className="h-4 w-4 mr-1" />
                    Most Popular
                  </div>
                </div>
              )}

              {/* Plan Header */}
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{tier.name}</h3>
                <p className="text-gray-600 text-sm mb-4">{tier.tagline}</p>
                
                <div className="flex items-baseline justify-center mb-4">
                  <span className="text-4xl font-bold text-gray-900">£{getPrice(tier)}</span>
                  <span className="text-gray-500 ml-2">
                    /{billingCycle === 'monthly' ? 'month' : 'month'}
                  </span>
                </div>

                {billingCycle === 'yearly' && (
                  <div className="text-green-600 text-sm font-semibold mb-2">
                    Save £{getAnnualSavings(tier)} annually
                  </div>
                )}

                <div className="text-xs text-gray-500 mb-4">
                  {billingCycle === 'yearly' ? `£${tier.yearlyPrice} billed annually` : 'Billed monthly'}
                </div>
              </div>

              {/* ROI Information */}
              <div className="bg-gradient-to-r ${tier.color} rounded-lg p-4 mb-6 text-white">
                <div className="text-sm font-semibold mb-2">Expected Returns:</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <div className="font-medium">{tier.avgJobsPerMonth}</div>
                    <div className="opacity-90">Jobs/month</div>
                  </div>
                  <div>
                    <div className="font-medium">{tier.avgJobValue}</div>
                    <div className="opacity-90">Per job</div>
                  </div>
                  <div className="col-span-2 border-t border-white/20 pt-2 mt-2">
                    <div className="font-semibold">{tier.totalMonthlyEarnings}</div>
                    <div className="opacity-90">Total monthly earnings</div>
                  </div>
                </div>
              </div>

              {/* Features List */}
              <div className="mb-6">
                <ul className="space-y-3">
                  {tier.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start">
                      <CheckIcon className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700 text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                {tier.limitations.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-xs text-gray-500 mb-2">Limitations:</p>
                    <ul className="space-y-1">
                      {tier.limitations.map((limitation, limitIndex) => (
                        <li key={limitIndex} className="text-xs text-gray-500">
                          • {limitation}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Target Audience */}
              <div className="mb-6 p-3 bg-gray-50 rounded-lg">
                <p className="text-xs font-semibold text-gray-700 mb-1">Perfect for:</p>
                <p className="text-xs text-gray-600">{tier.targetAudience}</p>
                <p className="text-xs font-semibold text-green-700 mt-2">
                  ROI: {tier.estimatedROI} • Payback: {tier.paybackPeriod}
                </p>
              </div>

              {/* CTA Button */}
              <button
                onClick={() => setSelectedPlan(tier.id)}
                className={`w-full py-3 px-4 rounded-lg font-semibold text-center transition-all duration-200 ${
                  tier.popular
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600 shadow-lg'
                    : selectedPlan === tier.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                } ${
                  selectedPlan === tier.id ? 'ring-2 ring-blue-300' : ''
                }`}
              >
                {selectedPlan === tier.id ? 'Selected' : `Choose ${tier.name}`}
              </button>

              <div className="mt-3 text-center">
                <Link 
                  href={`/subscription/signup?plan=${tier.id}&billing=${billingCycle}`}
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  Start 7-day free trial →
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Features Comparison Table */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-12">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Detailed Feature Comparison
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left py-4 px-4 font-semibold text-gray-900">Feature</th>
                  <th className="text-center py-4 px-4 font-semibold text-blue-600">Starter</th>
                  <th className="text-center py-4 px-4 font-semibold text-amber-600">Professional</th>
                  <th className="text-center py-4 px-4 font-semibold text-purple-600">Premium Elite</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr>
                  <td className="py-3 px-4 font-medium">Monthly Leads</td>
                  <td className="py-3 px-4 text-center">Up to 10</td>
                  <td className="py-3 px-4 text-center">Up to 50</td>
                  <td className="py-3 px-4 text-center">Unlimited</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Lead Response Time</td>
                  <td className="py-3 px-4 text-center">24 hours</td>
                  <td className="py-3 px-4 text-center">Instant</td>
                  <td className="py-3 px-4 text-center">Instant + Priority</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Service Categories</td>
                  <td className="py-3 px-4 text-center">3</td>
                  <td className="py-3 px-4 text-center">8</td>
                  <td className="py-3 px-4 text-center">All</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Customer Support</td>
                  <td className="py-3 px-4 text-center">Email (48h)</td>
                  <td className="py-3 px-4 text-center">Phone + Email</td>
                  <td className="py-3 px-4 text-center">24/7 Priority</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Insurance Partnerships</td>
                  <td className="py-3 px-4 text-center">Basic</td>
                  <td className="py-3 px-4 text-center">Enhanced</td>
                  <td className="py-3 px-4 text-center">Premium + Discounts</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Legal & Compliance Section */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-8 mb-12">
          <div className="flex items-center justify-center mb-6">
            <ShieldCheckIcon className="h-12 w-12 text-green-600" />
          </div>
          <h3 className="text-2xl font-bold text-center text-gray-900 mb-6">
            Legal Compliance & Protection
          </h3>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Full Legal Compliance</h4>
              <ul className="space-y-2 text-sm text-gray-700">
                <li>• GDPR compliant data handling</li>
                <li>• Consumer Rights Act 2015 adherence</li>
                <li>• Competition and Markets Authority approved</li>
                <li>• Building regulations compliance support</li>
                <li>• Health & Safety Executive guidelines</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Business Protection</h4>
              <ul className="space-y-2 text-sm text-gray-700">
                <li>• Payment protection guarantee</li>
                <li>• Dispute resolution service</li>
                <li>• Insurance verification system</li>
                <li>• Customer screening process</li>
                <li>• Legal document templates</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Guarantee & Support */}
        <div className="text-center bg-white rounded-2xl p-8 shadow-lg">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">
            100% Satisfaction Guarantee
          </h3>
          <p className="text-gray-600 mb-6 max-w-3xl mx-auto">
            We're so confident in our platform that we offer a 30-day money-back guarantee. 
            If you're not completely satisfied with the leads and features, we'll refund your subscription.
          </p>
          <div className="flex flex-wrap justify-center gap-4 mb-6">
            <div className="flex items-center text-sm text-gray-700">
              <CheckIcon className="h-5 w-5 text-green-500 mr-2" />
              7-day free trial
            </div>
            <div className="flex items-center text-sm text-gray-700">
              <CheckIcon className="h-5 w-5 text-green-500 mr-2" />
              No setup fees
            </div>
            <div className="flex items-center text-sm text-gray-700">
              <CheckIcon className="h-5 w-5 text-green-500 mr-2" />
              Cancel anytime
            </div>
            <div className="flex items-center text-sm text-gray-700">
              <CheckIcon className="h-5 w-5 text-green-500 mr-2" />
              30-day guarantee
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            <Link 
              href="/contact"
              className="inline-flex items-center px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <CreditCardIcon className="h-5 w-5 mr-2" />
              Speak to Sales
            </Link>
            <Link 
              href="/subscription/signup"
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Start Free Trial
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
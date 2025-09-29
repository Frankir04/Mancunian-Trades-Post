'use client'

import { useState } from 'react'
import Link from 'next/link'
import { 
  ShieldCheckIcon, 
  DocumentTextIcon, 
  CurrencyPoundIcon,
  PhoneIcon,
  HomeIcon,
  TruckIcon,
  WrenchScrewdriverIcon,
  CheckBadgeIcon
} from '@heroicons/react/24/solid'

interface InsuranceProduct {
  id: string
  name: string
  provider: string
  type: 'liability' | 'tools' | 'vehicle' | 'property' | 'income'
  monthlyPrice: number
  annualPrice: number
  commission: number
  coverage: string
  features: string[]
  targetTrades: string[]
  claimsProcess: string
  fca: boolean
  rating: number
}

export default function TraderInsuranceMarketplace() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedProducts, setSelectedProducts] = useState<string[]>([])

  const insuranceProducts: InsuranceProduct[] = [
    {
      id: 'public-liability-standard',
      name: 'Public Liability Insurance',
      provider: 'Simply Business',
      type: 'liability',
      monthlyPrice: 12,
      annualPrice: 120,
      commission: 25,
      coverage: '£1M - £6M Coverage',
      features: [
        '£1M to £6M public liability coverage',
        '24/7 claims helpline',
        'Legal expenses cover up to £100k',
        'Property damage protection',
        'Personal injury claims coverage',
        'Product liability included',
        'Retroactive cover available',
        'No excess on most claims'
      ],
      targetTrades: ['Plumbers', 'Electricians', 'Builders', 'Decorators', 'All Trades'],
      claimsProcess: '24-hour claim reporting, dedicated claims team, average settlement 7-14 days',
      fca: true,
      rating: 4.8
    },
    {
      id: 'tools-equipment-cover',
      name: 'Tools & Equipment Insurance',
      provider: 'Protectivity Insurance',
      type: 'tools',
      monthlyPrice: 8,
      annualPrice: 85,
      commission: 30,
      coverage: 'Up to £15,000 Tools',
      features: [
        'Tools covered up to £15,000',
        'Theft from vehicle or premises',
        'Accidental damage coverage',
        'New for old replacement',
        'Worldwide coverage included',
        'No excess on claims under £500',
        'Hired-in plant coverage',
        'Mobile phone protection'
      ],
      targetTrades: ['Carpenters', 'Electricians', 'Plumbers', 'Mechanics', 'Roofers'],
      claimsProcess: 'Online claims portal, photo evidence accepted, replacement within 48 hours',
      fca: true,
      rating: 4.6
    },
    {
      id: 'commercial-vehicle',
      name: 'Commercial Vehicle Insurance',
      provider: 'Admiral Business',
      type: 'vehicle',
      monthlyPrice: 45,
      annualPrice: 480,
      commission: 20,
      coverage: 'Full Comprehensive',
      features: [
        'Comprehensive commercial cover',
        'Goods in transit up to £5,000',
        'Business use classification',
        'Breakdown recovery included',
        'Windscreen cover (no excess)',
        'Legal protection included',
        'Multi-vehicle discounts',
        'Fleet management available'
      ],
      targetTrades: ['All trades with vehicles', 'Delivery services', 'Mobile traders'],
      claimsProcess: 'Approved repairers network, courtesy vehicle provided, glass replacement same day',
      fca: true,
      rating: 4.4
    },
    {
      id: 'employers-liability',
      name: 'Employers Liability Insurance',
      provider: 'Zurich Business Insurance',
      type: 'liability',
      monthlyPrice: 15,
      annualPrice: 160,
      commission: 22,
      coverage: '£10M Employers Liability',
      features: [
        'Legally required £10M coverage',
        'Employee injury protection',
        'Disease claims coverage',
        'Legal defense costs included',
        'Temporary worker coverage',
        'Work experience cover',
        'Worldwide territorial limits',
        'Automatic policy updates'
      ],
      targetTrades: ['Any business with employees', 'Subcontractors', 'Apprenticeship schemes'],
      claimsProcess: 'Dedicated EL claims team, injury rehabilitation support, legal representation',
      fca: true,
      rating: 4.7
    },
    {
      id: 'income-protection',
      name: 'Income Protection Insurance',
      provider: 'Legal & General',
      type: 'income',
      monthlyPrice: 25,
      annualPrice: 280,
      commission: 35,
      coverage: 'Up to £2,500/month',
      features: [
        'Income replacement up to £2,500/month',
        'Accident and sickness cover',
        'Long-term disability protection',
        'Rehabilitation support included',
        'Partial benefit payments',
        'Guaranteed premium rates',
        'Own occupation definition',
        'Return to work support'
      ],
      targetTrades: ['Self-employed traders', 'Sole traders', 'Business owners'],
      claimsProcess: 'Medical assessment, ongoing support, rehabilitation services, return to work planning',
      fca: true,
      rating: 4.5
    },
    {
      id: 'professional-indemnity',
      name: 'Professional Indemnity Insurance',
      provider: 'Hiscox Business Insurance',
      type: 'liability',
      monthlyPrice: 18,
      annualPrice: 195,
      commission: 28,
      coverage: '£250k - £2M Coverage',
      features: [
        'Professional negligence protection',
        'Errors and omissions cover',
        'Legal defense costs included',
        'Regulatory investigation support',
        'Reputation management',
        'Data protection liability',
        'Cyber liability included',
        'Worldwide territorial cover'
      ],
      targetTrades: ['Consultants', 'Architects', 'Engineers', 'Surveyors', 'Design professionals'],
      claimsProcess: 'Specialist PI claims handlers, legal expert network, reputation management support',
      fca: true,
      rating: 4.9
    }
  ]

  const categories = [
    { id: 'all', name: 'All Insurance', icon: ShieldCheckIcon },
    { id: 'liability', name: 'Liability Cover', icon: DocumentTextIcon },
    { id: 'tools', name: 'Tools & Equipment', icon: WrenchScrewdriverIcon },
    { id: 'vehicle', name: 'Vehicle Insurance', icon: TruckIcon },
    { id: 'property', name: 'Property Cover', icon: HomeIcon },
    { id: 'income', name: 'Income Protection', icon: CurrencyPoundIcon }
  ]

  const filteredProducts = selectedCategory === 'all' 
    ? insuranceProducts 
    : insuranceProducts.filter(product => product.type === selectedCategory)

  const toggleProductSelection = (productId: string) => {
    setSelectedProducts(prev => 
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    )
  }

  const calculateTotalCommission = () => {
    return selectedProducts.reduce((total, productId) => {
      const product = insuranceProducts.find(p => p.id === productId)
      return total + (product?.commission || 0)
    }, 0)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <ShieldCheckIcon className="h-16 w-16 text-blue-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Trader Insurance Marketplace
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-4xl mx-auto">
            Get the right insurance protection for your trade business. All products are FCA regulated, 
            competitively priced, and offer exclusive discounts for Mancunian Trades Post members.
          </p>
          
          {/* Commission Banner */}
          <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg p-4 max-w-2xl mx-auto mb-8">
            <p className="font-semibold">💰 Earn Commission: We donate 50% of our commission back to you as cashback!</p>
            <p className="text-sm mt-1">The more policies you maintain, the more you save on your subscription.</p>
          </div>
        </div>

        {/* Category Filter */}
        <div className="mb-8">
          <div className="flex flex-wrap justify-center gap-4">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex items-center px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                  selectedCategory === category.id
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-white text-gray-700 hover:bg-blue-50 border border-gray-200'
                }`}
              >
                <category.icon className="h-5 w-5 mr-2" />
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {/* Insurance Products Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8 mb-12">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className={`bg-white rounded-2xl shadow-lg border-2 transition-all duration-300 hover:shadow-xl ${
                selectedProducts.includes(product.id) 
                  ? 'border-blue-500 ring-2 ring-blue-200' 
                  : 'border-gray-200'
              }`}
            >
              <div className="p-6">
                {/* Product Header */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1">{product.name}</h3>
                    <p className="text-sm text-gray-600">{product.provider}</p>
                  </div>
                  <div className="flex items-center">
                    <CheckBadgeIcon className="h-5 w-5 text-green-500 mr-1" />
                    <span className="text-xs text-green-600 font-medium">FCA Regulated</span>
                  </div>
                </div>

                {/* Coverage & Price */}
                <div className="bg-blue-50 rounded-lg p-4 mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">Coverage</span>
                    <span className="text-sm font-bold text-blue-600">{product.coverage}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Monthly Premium</span>
                    <div className="text-right">
                      <span className="text-lg font-bold text-gray-900">£{product.monthlyPrice}</span>
                      <div className="text-xs text-gray-500">£{product.annualPrice} annually</div>
                    </div>
                  </div>
                </div>

                {/* Your Commission */}
                <div className="bg-green-50 rounded-lg p-3 mb-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-green-700">Your Cashback</span>
                    <span className="text-lg font-bold text-green-600">£{product.commission}/year</span>
                  </div>
                  <p className="text-xs text-green-600 mt-1">Paid back to reduce your subscription costs</p>
                </div>

                {/* Features */}
                <div className="mb-4">
                  <h4 className="font-semibold text-gray-900 mb-2">Key Features</h4>
                  <ul className="space-y-1">
                    {product.features.slice(0, 4).map((feature, index) => (
                      <li key={index} className="flex items-start text-sm text-gray-700">
                        <CheckBadgeIcon className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  {product.features.length > 4 && (
                    <p className="text-xs text-blue-600 mt-2">+{product.features.length - 4} more features</p>
                  )}
                </div>

                {/* Target Trades */}
                <div className="mb-4">
                  <h4 className="font-semibold text-gray-900 mb-2">Perfect For</h4>
                  <div className="flex flex-wrap gap-1">
                    {product.targetTrades.slice(0, 3).map((trade, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-700"
                      >
                        {trade}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Rating */}
                <div className="flex items-center mb-4">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <svg
                        key={i}
                        className={`h-4 w-4 ${
                          i < Math.floor(product.rating) ? 'text-yellow-400' : 'text-gray-300'
                        }`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <span className="ml-2 text-sm text-gray-600">{product.rating}/5</span>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2">
                  <button
                    onClick={() => toggleProductSelection(product.id)}
                    className={`w-full py-3 px-4 rounded-lg font-semibold transition-all duration-200 ${
                      selectedProducts.includes(product.id)
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {selectedProducts.includes(product.id) ? 'Added to Quote' : 'Add to Quote'}
                  </button>
                  <Link
                    href={`/insurance/quote?product=${product.id}`}
                    className="block w-full py-2 px-4 text-center border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                  >
                    Get Individual Quote
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Selected Products Summary */}
        {selectedProducts.length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-12">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Your Insurance Package</h3>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h4 className="font-semibold text-gray-900 mb-4">Selected Products ({selectedProducts.length})</h4>
                <div className="space-y-3">
                  {selectedProducts.map(productId => {
                    const product = insuranceProducts.find(p => p.id === productId)
                    if (!product) return null
                    return (
                      <div key={productId} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">{product.name}</p>
                          <p className="text-sm text-gray-600">{product.provider}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-gray-900">£{product.monthlyPrice}/mo</p>
                          <p className="text-sm text-green-600">+£{product.commission} cashback</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
              <div>
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg p-6">
                  <h4 className="font-semibold mb-4">Package Summary</h4>
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between">
                      <span>Total Monthly Premium:</span>
                      <span className="font-bold">
                        £{selectedProducts.reduce((total, id) => {
                          const product = insuranceProducts.find(p => p.id === id)
                          return total + (product?.monthlyPrice || 0)
                        }, 0)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Annual Cashback:</span>
                      <span className="font-bold text-green-300">£{calculateTotalCommission()}</span>
                    </div>
                    <div className="border-t border-white/20 pt-2">
                      <div className="flex justify-between">
                        <span>Net Monthly Cost:</span>
                        <span className="font-bold text-lg">
                          £{Math.round((selectedProducts.reduce((total, id) => {
                            const product = insuranceProducts.find(p => p.id === id)
                            return total + (product?.monthlyPrice || 0)
                          }, 0) * 12 - calculateTotalCommission()) / 12)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Link
                    href={`/insurance/checkout?products=${selectedProducts.join(',')}`}
                    className="block w-full bg-white text-blue-600 text-center font-semibold py-3 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    Get Complete Quote
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Legal & Compliance */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-8 mb-12">
          <div className="text-center mb-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Legal Compliance & Protection</h3>
            <p className="text-gray-600 max-w-3xl mx-auto">
              All insurance products are provided by FCA-regulated insurers. We act as an appointed representative 
              and are committed to treating customers fairly under FCA guidelines.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <CheckBadgeIcon className="h-12 w-12 text-green-600 mx-auto mb-3" />
              <h4 className="font-semibold text-gray-900 mb-2">FCA Regulated</h4>
              <p className="text-sm text-gray-600">All providers are authorized and regulated by the Financial Conduct Authority</p>
            </div>
            <div className="text-center">
              <DocumentTextIcon className="h-12 w-12 text-blue-600 mx-auto mb-3" />
              <h4 className="font-semibold text-gray-900 mb-2">Transparent Terms</h4>
              <p className="text-sm text-gray-600">Clear policy documents, no hidden fees, comprehensive coverage details</p>
            </div>
            <div className="text-center">
              <PhoneIcon className="h-12 w-12 text-purple-600 mx-auto mb-3" />
              <h4 className="font-semibold text-gray-900 mb-2">Expert Support</h4>
              <p className="text-sm text-gray-600">Dedicated insurance advisors to help you choose the right coverage</p>
            </div>
          </div>

          <div className="mt-8 bg-white rounded-lg p-6">
            <h4 className="font-semibold text-gray-900 mb-4">Important Information</h4>
            <div className="text-sm text-gray-700 space-y-2">
              <p>• Mancunian Trades Post Ltd is an appointed representative of insurance brokers regulated by the FCA</p>
              <p>• Commission payments are made annually and applied as credits to your subscription account</p>
              <p>• All quotes are subject to underwriting and may vary based on individual circumstances</p>
              <p>• Cooling-off periods and cancellation rights apply to all insurance products</p>
              <p>• Financial Services Compensation Scheme protection applies where eligible</p>
            </div>
          </div>
        </div>

        {/* Contact & Support */}
        <div className="text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">Need Help Choosing?</h3>
          <p className="text-gray-600 mb-6">
            Our insurance experts are here to help you find the perfect coverage for your trade business.
          </p>
          <div className="flex justify-center gap-4">
            <Link
              href="tel:0161-123-4567"
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <PhoneIcon className="h-5 w-5 mr-2" />
              Call: 0161-123-4567
            </Link>
            <Link
              href="/insurance/advisor"
              className="inline-flex items-center px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Book Consultation
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
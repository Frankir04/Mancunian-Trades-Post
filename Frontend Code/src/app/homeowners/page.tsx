'use client';

import { useState } from 'react';
import Link from 'next/link';
import { 
  Search, 
  Star, 
  Shield, 
  Clock, 
  CheckCircle, 
  ArrowRight,
  Play,
  Users,
  Award,
  TrendingUp,
  MessageSquare,
  Calendar,
  CreditCard,
  Zap
} from 'lucide-react';

export default function HomeownersPage() {
  const [activeTab, setActiveTab] = useState('find');

  const services = [
    { name: 'Plumbing', icon: '🔧', jobs: 1250, avgPrice: '£145' },
    { name: 'Electrical', icon: '⚡', jobs: 890, avgPrice: '£180' },
    { name: 'Heating', icon: '🔥', jobs: 760, avgPrice: '£220' },
    { name: 'Building', icon: '🏗️', jobs: 650, avgPrice: '£350' },
    { name: 'Roofing', icon: '🏠', jobs: 420, avgPrice: '£280' },
    { name: 'Gardening', icon: '🌿', jobs: 380, avgPrice: '£85' }
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      location: "Didsbury, Manchester",
      rating: 5,
      text: "Found an amazing plumber through Mancunian Trades Post. Quick response, fair price, and excellent work quality. Highly recommended!",
      service: "Emergency plumbing repair"
    },
    {
      name: "Mike Thompson", 
      location: "Chorlton, Manchester",
      rating: 5,
      text: "The AI matching system found me the perfect electrician for my kitchen renovation. Professional service from start to finish.",
      service: "Kitchen rewiring"
    },
    {
      name: "Emma Davis",
      location: "Northern Quarter, Manchester", 
      rating: 5,
      text: "Transparent pricing and verified tradespeople gave me confidence. My bathroom renovation was completed on time and on budget.",
      service: "Bathroom renovation"
    }
  ];

  const howItWorks = [
    {
      step: 1,
      title: "Describe Your Job",
      description: "Tell us what you need doing - from small repairs to major renovations",
      icon: <MessageSquare className="w-8 h-8" />
    },
    {
      step: 2,
      title: "Get Matched",
      description: "Our AI finds verified tradespeople in your area with the right skills",
      icon: <Zap className="w-8 h-8" />
    },
    {
      step: 3,
      title: "Compare Quotes",
      description: "Receive detailed quotes from multiple traders and choose the best fit",
      icon: <CreditCard className="w-8 h-8" />
    },
    {
      step: 4,
      title: "Get It Done",
      description: "Work directly with your chosen tradesperson and leave a review",
      icon: <CheckCircle className="w-8 h-8" />
    }
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      {/* Hero Section */}
      <div className="relative py-20 bg-gradient-to-br from-[var(--bg)] via-[var(--card)] to-[var(--bg)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-6 text-[var(--fg)]">
                Find Trusted <span className="text-[var(--primary)]">Mancunian Tradespeople</span> in Minutes
              </h1>
              <p className="text-xl mb-8 text-[var(--muted)]">
                Connect with verified, insured local tradespeople through <span className="font-semibold text-[var(--primary)]">Mancunian Trades Post</span>. Get free quotes, transparent pricing, and guaranteed quality work for your home projects.
              </p>
              
              {/* Quick Service Selector */}
              <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg shadow-lg p-6 mb-8">
                <h3 className="text-lg font-semibold text-[var(--fg)] mb-4">What do you need help with?</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {services.slice(0, 6).map((service, index) => (
                    <Link
                      key={service.name}
                      href={`/services/${service.name.toLowerCase()}`}
                      className="p-3 border border-[var(--border)] rounded-lg hover:border-[var(--primary)] hover:bg-[var(--accent)] transition-all group text-center"
                    >
                      <div className="text-2xl mb-1">{service.icon}</div>
                      <div className="text-sm font-medium text-[var(--muted)] group-hover:text-[var(--primary)]">{service.name}</div>
                    </Link>
                  ))}
                </div>
                <Link 
                  href="/services"
                  className="block text-center mt-4 text-[var(--primary)] hover:text-[var(--primary-hover)] font-medium"
                >
                  View all services →
                </Link>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/auth/register"
                  className="bg-[var(--primary)] text-black px-8 py-4 rounded-lg font-semibold hover:bg-[var(--primary-hover)] transition-colors inline-flex items-center justify-center"
                >
                  Get Free Quotes
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
                <button className="border border-[var(--border)] text-[var(--muted)] px-8 py-4 rounded-lg font-semibold hover:bg-[var(--accent)] transition-colors inline-flex items-center justify-center">
                  <Play className="mr-2 w-5 h-5" />
                  Watch How It Works
                </button>
              </div>
            </div>
            
            <div className="relative">
              <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl shadow-2xl p-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-[var(--fg)]">Quick Job Request</h3>
                  <span className="bg-[var(--success)] bg-opacity-20 text-[var(--success)] text-xs font-medium px-2 py-1 rounded-full">Free</span>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[var(--muted)] mb-1">What needs doing?</label>
                    <input
                      type="text"
                      placeholder="e.g. Fix leaking tap in kitchen"
                      className="w-full p-3 border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] rounded-lg focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-[var(--muted)] mb-1">Postcode</label>
                    <input
                      type="text"
                      placeholder="e.g. M1 4FG"
                      className="w-full p-3 border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] rounded-lg focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-[var(--muted)] mb-1">When do you need it done?</label>
                    <select className="w-full p-3 border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] rounded-lg focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent">
                      <option>As soon as possible</option>
                      <option>Within a week</option>
                      <option>Within a month</option>
                      <option>I'm flexible</option>
                    </select>
                  </div>
                  
                  <Link
                    href="/auth/register"
                    className="w-full bg-[var(--primary)] text-black py-3 rounded-lg font-semibold hover:bg-[var(--primary-hover)] transition-colors flex items-center justify-center"
                  >
                    Get Free Quotes
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Link>
                </div>
                
                <p className="text-xs text-[var(--muted)] text-center mt-4">
                  ✓ Free quotes ✓ No obligation ✓ Local tradespeople
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-[var(--primary)] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-black mb-2">15,000+</div>
              <div className="text-black text-opacity-80">Jobs Completed</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-black mb-2">2,500+</div>
              <div className="text-black text-opacity-80">Verified Tradespeople</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-black mb-2">4.8/5</div>
              <div className="text-black text-opacity-80">Average Rating</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-black mb-2">98%</div>
              <div className="text-black text-opacity-80">Customer Satisfaction</div>
            </div>
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="py-20 bg-[var(--card)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-[var(--fg)]">How It Works</h2>
            <p className="text-xl text-[var(--secondary)]">Getting quality tradespeople has never been easier</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {howItWorks.map((step, index) => (
              <div key={step.step} className="text-center">
                <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-[var(--primary)] text-black">
                  {step.icon}
                </div>
                <h3 className="text-xl font-semibold mb-2 text-[var(--fg)]">{step.title}</h3>
                <p className="text-[var(--secondary)]">{step.description}</p>
                {index < howItWorks.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-full w-full">
                    <ArrowRight className="w-6 h-6 mx-auto text-[var(--muted)]" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Popular Services */}
      <div className="py-20 bg-[var(--bg)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-[var(--fg)]">Popular Services</h2>
            <p className="text-xl text-[var(--secondary)]">Find the right tradesperson for your needs</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, index) => (
              <Link
                key={service.name}
                href={`/services/${service.name.toLowerCase()}`}
                className="rounded-lg p-6 hover:shadow-lg transition-shadow group bg-[var(--card)] border border-[var(--border)]"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-3xl mb-3">{service.icon}</div>
                    <h3 className="text-xl font-semibold mb-2 group-hover:text-[var(--primary)] text-[var(--fg)]">{service.name}</h3>
                    <p className="text-sm mb-3 text-[var(--secondary)]">{service.jobs} jobs completed</p>
                    <p className="text-lg font-semibold text-[var(--primary)]">From {service.avgPrice}</p>
                  </div>
                  <ArrowRight className="w-5 h-5 group-hover:text-[var(--primary)] transition-colors text-[var(--muted)]" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Testimonials */}
      <div className="py-20 bg-[var(--card)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-[var(--fg)]">What Our Customers Say</h2>
            <p className="text-xl text-[var(--secondary)]">Real reviews from real Manchester homeowners</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="rounded-lg p-6 shadow-sm bg-[var(--bg)] border border-[var(--border)]">
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-[var(--primary)] fill-current" />
                  ))}
                </div>
                <p className="mb-4 text-[var(--secondary)]">"{testimonial.text}"</p>
                <div>
                  <p className="font-semibold text-[var(--fg)]">{testimonial.name}</p>
                  <p className="text-sm text-[var(--muted)]">{testimonial.location}</p>
                  <p className="text-sm mt-1 text-[var(--primary)]">{testimonial.service}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Why Choose Mancunian Trades Post */}
      <div className="py-20 bg-[var(--bg)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-[var(--fg)]">Why Choose Mancunian Trades Post?</h2>
            <p className="text-xl text-[var(--secondary)]">Thousands of Manchester homeowners trust us with their projects</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-[var(--primary)] text-black">
                <Shield className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-[var(--fg)]">Verified & Trusted</h3>
              <p className="text-[var(--secondary)]">All traders are verified with insurance checks, ID verification, and genuine customer reviews from real Manchester residents.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-[var(--primary)] text-black">
                <Zap className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-[var(--fg)]">AI-Powered Matching</h3>
              <p className="text-[var(--secondary)]">Our intelligent system considers your location, budget, timeline, and job complexity to find the perfect Manchester tradesperson for you.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-[var(--primary)] text-black">
                <CreditCard className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-[var(--fg)]">Transparent Pricing</h3>
              <p className="text-[var(--secondary)]">Get detailed, itemized quotes with no hidden fees. Compare prices easily and choose what works best for your budget.</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20 bg-[var(--primary)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-black mb-4">
            Ready to Get Your Job Done?
          </h2>
          <p className="text-xl text-black text-opacity-80 mb-8">
            Join thousands of Manchester homeowners who trust us with their projects
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/auth/register"
              className="bg-black text-[var(--primary)] px-8 py-4 rounded-lg font-semibold hover:bg-gray-900 transition-colors inline-flex items-center justify-center"
            >
              Get Started - It's Free
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
            <Link
              href="/pricing"
              className="border-2 border-black text-black px-8 py-4 rounded-lg font-semibold hover:bg-black hover:text-[var(--primary)] transition-colors inline-flex items-center justify-center"
            >
              View Pricing
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

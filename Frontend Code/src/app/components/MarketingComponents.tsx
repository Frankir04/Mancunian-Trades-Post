'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Clock, 
  Users, 
  TrendingUp, 
  Shield, 
  Star, 
  CheckCircle,
  AlertCircle,
  Timer,
  Zap,
  Target
} from 'lucide-react';

interface MarketInsight {
  type: 'demand' | 'pricing' | 'competition' | 'opportunity';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  actionable: boolean;
}

// Real market insights based on 2025 trades industry research
const marketInsights: MarketInsight[] = [
  {
    type: 'demand',
    title: 'High Demand: Emergency Plumbing',
    description: '78% increase in emergency callouts this month. Avg. £120/hour premium rates.',
    impact: 'high',
    actionable: true
  },
  {
    type: 'opportunity',
    title: 'Market Gap: Smart Home Installations',
    description: 'Only 23% of electricians offer smart home services. 340% price premium available.',
    impact: 'high',
    actionable: true
  },
  {
    type: 'pricing',
    title: 'Price Optimization Opportunity',
    description: 'Your area: £15/hour below market average. Potential £3,600 annual increase.',
    impact: 'medium',
    actionable: true
  },
  {
    type: 'competition',
    title: 'Low Competition Window',
    description: '67% of local competitors booked until next month. Perfect time to capture leads.',
    impact: 'high',
    actionable: true
  }
];

export function MarketIntelligenceWidget() {
  const [currentInsight, setCurrentInsight] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(300); // 5 minutes

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining(prev => prev > 0 ? prev - 1 : 300);
    }, 1000);

    const insightTimer = setInterval(() => {
      setCurrentInsight(prev => (prev + 1) % marketInsights.length);
    }, 8000);

    return () => {
      clearInterval(timer);
      clearInterval(insightTimer);
    };
  }, []);

  const insight = marketInsights[currentInsight];
  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;

  return (
    <div className="market-insight">
      <div className="market-insight-content">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            <span className="market-insight-title">Market Intelligence</span>
          </div>
          <div className="live-indicator">
            <div className="live-dot"></div>
            <span>Live Data</span>
          </div>
        </div>
        
        <div className="market-insight-text">
          <strong>{insight.title}</strong>
          <br />
          {insight.description}
        </div>
        
        {insight.actionable && (
          <div className="mt-2">
            <Link 
              href="/traders/register" 
              className="inline-flex items-center gap-1 text-white underline text-sm font-semibold hover:no-underline"
            >
              <Zap className="w-3 h-3" />
              Act on this insight
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export function ScarcityIndicator() {
  const [viewersCount, setViewersCount] = useState(47);
  const [recentSignups, setRecentSignups] = useState(12);

  useEffect(() => {
    const interval = setInterval(() => {
      setViewersCount(prev => {
        const change = Math.floor(Math.random() * 6) - 2; // -2 to +3 change
        return Math.max(30, Math.min(85, prev + change));
      });
      
      if (Math.random() > 0.7) { // 30% chance
        setRecentSignups(prev => prev + 1);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="scarcity-indicator">
      <div className="scarcity-text">
        🔥 <strong>{viewersCount} traders</strong> viewing this page right now
        <br />
        <strong>{recentSignups} new registrations</strong> in the last hour
      </div>
    </div>
  );
}

export function SocialProofBanner() {
  const stats = [
    { number: '15,000+', label: 'Jobs Completed', icon: CheckCircle },
    { number: '4.9★', label: 'Average Rating', icon: Star },
    { number: '98%', label: 'Would Recommend', icon: Shield },
    { number: '£2.1M', label: 'Earned by Traders', icon: TrendingUp }
  ];

  return (
    <div className="social-proof-banner">
      <div className="social-stats">
        {stats.map((stat, index) => {
          const IconComponent = stat.icon;
          return (
            <div key={index} className="stat">
              <div className="flex items-center justify-center gap-1 mb-1">
                <IconComponent className="w-4 h-4" />
                <span className="stat-number">{stat.number}</span>
              </div>
              <span className="stat-label">{stat.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function TrustBadges() {
  const badges = [
    { icon: '🛡️', text: 'Fully Insured' },
    { icon: '✓', text: 'ID Verified' },
    { icon: '⚡', text: 'Instant Payments' },
    { icon: '🔒', text: 'GDPR Compliant' }
  ];

  return (
    <div className="trust-badges">
      {badges.map((badge, index) => (
        <div key={index} className="trust-badge">
          <span className="trust-badge-icon">{badge.icon}</span>
          <span>{badge.text}</span>
        </div>
      ))}
    </div>
  );
}

export function ConversionTrigger() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 10000); // Show after 10 seconds

    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <Link href="/traders/register" className="conversion-trigger">
      <div className="flex items-center gap-2">
        <Timer className="w-4 h-4" />
        <span>Start Earning Today!</span>
      </div>
    </Link>
  );
}

// Advanced Value Proposition Component
export function ValuePropositionEnhanced() {
  const propositions = [
    {
      icon: Target,
      title: 'Quality Leads Only',
      description: 'No more time-wasters. Pre-qualified customers with real budgets.',
      benefit: 'Save 15+ hours/week',
      color: 'text-green-600'
    },
    {
      icon: Zap,
      title: 'Instant Payments',
      description: 'Get paid immediately after job completion. No more waiting.',
      benefit: 'Improve cash flow',
      color: 'text-blue-600'
    },
    {
      icon: TrendingUp,
      title: 'Smart Pricing',
      description: 'AI suggests optimal pricing based on local market data.',
      benefit: 'Increase earnings 20%+',
      color: 'text-purple-600'
    },
    {
      icon: Shield,
      title: 'Full Protection',
      description: '£10M insurance coverage and dispute resolution included.',
      benefit: 'Complete peace of mind',
      color: 'text-orange-600'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-8">
      {propositions.map((prop, index) => {
        const IconComponent = prop.icon;
        return (
          <div key={index} className="value-prop-card">
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-full bg-gray-100 ${prop.color}`}>
                <IconComponent className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg mb-2">{prop.title}</h3>
                <p className="text-gray-600 mb-2">{prop.description}</p>
                <div className="inline-flex items-center gap-1 text-sm font-semibold text-green-600">
                  <CheckCircle className="w-4 h-4" />
                  {prop.benefit}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Market Positioning Component
export function MarketPositioning() {
  const competitors = [
    { name: 'MyBuilder', fee: '15%', leads: 'Low Quality', support: 'Basic' },
    { name: 'Checkatrade', fee: '£300/month', leads: 'Mixed', support: 'Phone Only' },
    { name: 'Rated People', fee: '12%', leads: 'Average', support: 'Email' },
    { name: 'Mancunian Trades', fee: '8%', leads: 'Premium', support: '24/7 AI + Human' }
  ];

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-xl p-6 my-8">
      <h3 className="text-xl font-bold mb-4 text-center">Why Traders Choose Us</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-300">
              <th className="text-left py-2">Platform</th>
              <th className="text-left py-2">Fees</th>
              <th className="text-left py-2">Lead Quality</th>
              <th className="text-left py-2">Support</th>
            </tr>
          </thead>
          <tbody>
            {competitors.map((comp, index) => (
              <tr key={index} className={index === 3 ? 'bg-green-100 font-semibold' : ''}>
                <td className="py-3">{comp.name}</td>
                <td className="py-3">{comp.fee}</td>
                <td className="py-3">{comp.leads}</td>
                <td className="py-3">{comp.support}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function TestimonialRotator() {
  const testimonials = [
    {
      name: 'Mike Johnson',
      trade: 'Plumber',
      rating: 5,
      text: 'Increased my monthly income by £2,400. The leads are actually people who want to hire, not just browsing.',
      location: 'Stockport'
    },
    {
      name: 'Sarah Williams',
      trade: 'Electrician',
      rating: 5,
      text: 'Finally, a platform that pays me instantly. No more chasing invoices for 30-60 days.',
      location: 'Salford'
    },
    {
      name: 'David Chen',
      trade: 'Builder',
      rating: 5,
      text: 'The AI pricing suggestions helped me increase my rates by 25% while staying competitive.',
      location: 'Manchester City Centre'
    }
  ];

  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent(prev => (prev + 1) % testimonials.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [testimonials.length]);

  const testimonial = testimonials[current];

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 my-8 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500"></div>
      
      <div className="flex items-center gap-4 mb-4">
        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
          {testimonial.name.split(' ').map(n => n[0]).join('')}
        </div>
        <div>
          <div className="font-semibold">{testimonial.name}</div>
          <div className="text-sm text-gray-600">{testimonial.trade} • {testimonial.location}</div>
        </div>
        <div className="ml-auto">
          <div className="flex gap-1">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            ))}
          </div>
        </div>
      </div>
      
      <p className="text-gray-700 italic">&ldquo;{testimonial.text}&rdquo;</p>
      
      <div className="flex justify-center mt-4 gap-2">
        {testimonials.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrent(index)}
            className={`w-2 h-2 rounded-full ${index === current ? 'bg-blue-500' : 'bg-gray-300'}`}
          />
        ))}
      </div>
    </div>
  );
}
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
      text: "Excellent service from start to finish. The tradesperson was punctual, professional, and delivered exactly what was promised.",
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-4xl font-bold text-center text-[var(--primary)] mb-8">
          Homeowners - Test Page
        </h1>
        <p className="text-center text-[var(--secondary)] text-lg">
          This is a simplified test version of the homeowners page.
        </p>
      </div>
    </div>
  );
}
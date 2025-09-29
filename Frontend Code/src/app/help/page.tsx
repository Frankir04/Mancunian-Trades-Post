'use client';

import { useState } from 'react';
import Link from 'next/link';
import { 
  Search, 
  HelpCircle, 
  FileQuestion, 
  MessageCircle, 
  Phone, 
  Mail,
  BookOpen,
  Wrench,
  Users,
  CreditCard,
  Shield,
  Settings,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Star,
  CheckCircle,
  AlertCircle,
  Video,
  FileText
} from 'lucide-react';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  helpful: number;
  tags: string[];
}

interface Category {
  id: string;
  name: string;
  icon: any;
  description: string;
  count: number;
}

export default function HelpPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedFAQs, setExpandedFAQs] = useState<Set<string>>(new Set());

  const categories: Category[] = [
    {
      id: 'all',
      name: 'All Topics',
      icon: BookOpen,
      description: 'Browse all help topics',
      count: 24
    },
    {
      id: 'getting-started',
      name: 'Getting Started',
      icon: Users,
      description: 'Setting up your account and profile',
      count: 8
    },
    {
      id: 'leads-jobs',
      name: 'Leads & Jobs',
      icon: Wrench,
      description: 'Managing leads, quotes, and job completion',
      count: 6
    },
    {
      id: 'payments',
      name: 'Payments & Billing',
      icon: CreditCard,
      description: 'Subscription plans, invoices, and payments',
      count: 5
    },
    {
      id: 'safety-verification',
      name: 'Safety & Verification',
      icon: Shield,
      description: 'Account verification and safety guidelines',
      count: 3
    },
    {
      id: 'technical',
      name: 'Technical Support',
      icon: Settings,
      description: 'App issues, browser problems, and technical help',
      count: 2
    }
  ];

  const faqs: FAQItem[] = [
    {
      id: '1',
      question: 'How do I sign up as a tradesperson?',
      answer: 'Getting started is easy! Click "Join as Tradesperson" on our homepage, then complete your profile with your trade skills, qualifications, and coverage area. We\'ll verify your credentials (usually within 24 hours) and you can start receiving leads immediately.',
      category: 'getting-started',
      helpful: 94,
      tags: ['signup', 'registration', 'verification']
    },
    {
      id: '2',
      question: 'What documents do I need for verification?',
      answer: 'You\'ll need: 1) Valid trade certification/qualification certificates, 2) Public liability insurance certificate (minimum £1M), 3) Photo ID (passport or driving licence), 4) Proof of address (utility bill or bank statement), 5) Business registration (if applicable). All documents can be uploaded directly through your dashboard.',
      category: 'safety-verification',
      helpful: 87,
      tags: ['verification', 'documents', 'insurance']
    },
    {
      id: '3',
      question: 'How much does it cost to use the platform?',
      answer: 'We offer three plans: Starter (Free) - up to 5 leads/month; Plus (£39/month) - up to 30 leads/month with AI tools; Pro (£99/month) - unlimited leads and full feature access. No commission fees on completed jobs - you keep 100% of what you earn.',
      category: 'payments',
      helpful: 92,
      tags: ['pricing', 'subscription', 'costs']
    },
    {
      id: '4',
      question: 'How do I receive and respond to leads?',
      answer: 'Leads matching your skills and area are sent via email and app notifications. Log into your dashboard to view full details, customer contact information, and project requirements. Use our Quote Builder to create professional estimates and send them directly through the platform.',
      category: 'leads-jobs',
      helpful: 89,
      tags: ['leads', 'quotes', 'notifications']
    },
    {
      id: '5',
      question: 'What happens if a customer doesn\'t pay?',
      answer: 'All payments go through our secure system. For subscription customers, payment is guaranteed. For direct bookings, we offer payment protection and dispute resolution. If a customer fails to pay, we\'ll help recover the funds and may remove them from the platform.',
      category: 'payments',
      helpful: 85,
      tags: ['payment protection', 'disputes', 'non-payment']
    },
    {
      id: '6',
      question: 'Can I set my own prices and availability?',
      answer: 'Absolutely! You control your pricing, availability, and service areas. Set your hourly rates, fixed prices for common jobs, and mark when you\'re available to take on new work. The AI matching system will only send you leads that match your criteria.',
      category: 'leads-jobs',
      helpful: 91,
      tags: ['pricing', 'availability', 'control']
    },
    {
      id: '7',
      question: 'How does the AI matching system work?',
      answer: 'Our AI analyzes job requirements, location, urgency, budget, and your skills/availability to send you the most relevant leads. The system learns from your preferences and success rates to improve matching over time. You can also set filters to control what types of jobs you receive.',
      category: 'leads-jobs',
      helpful: 88,
      tags: ['AI', 'matching', 'algorithm']
    },
    {
      id: '8',
      question: 'What insurance do I need?',
      answer: 'You must have public liability insurance with minimum £1M coverage. We also recommend professional indemnity insurance and employer\'s liability if you have staff. Some customers may require higher coverage for larger projects. Always check requirements before starting work.',
      category: 'safety-verification',
      helpful: 83,
      tags: ['insurance', 'liability', 'requirements']
    },
    {
      id: '9',
      question: 'How do I build trust with customers?',
      answer: 'Complete your profile with photos of previous work, detailed descriptions of your services, and any certifications. Respond quickly to leads, provide detailed quotes, and maintain professional communication. Positive reviews from completed jobs will significantly boost your profile.',
      category: 'getting-started',
      helpful: 90,
      tags: ['trust', 'reviews', 'profile']
    },
    {
      id: '10',
      question: 'Can I cancel my subscription anytime?',
      answer: 'Yes, you can upgrade, downgrade, or cancel your subscription at any time. Changes take effect at your next billing cycle. If you cancel, you\'ll retain access to your current plan features until the end of your paid period. No cancellation fees apply.',
      category: 'payments',
      helpful: 86,
      tags: ['cancellation', 'subscription', 'billing']
    }
  ];

  const filteredFAQs = faqs.filter(faq => {
    const matchesSearch = searchTerm === '' || 
      faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const toggleFAQ = (id: string) => {
    const newExpanded = new Set(expandedFAQs);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedFAQs(newExpanded);
  };

  const quickActions = [
    {
      title: 'Video Tutorials',
      description: 'Step-by-step video guides',
      icon: <Video className="w-6 h-6" />,
      link: '/help/tutorials',
      color: 'blue'
    },
    {
      title: 'Getting Started Guide',
      description: 'Complete setup walkthrough',
      icon: <BookOpen className="w-6 h-6" />,
      link: '/help/getting-started',
      color: 'green'
    },
    {
      title: 'Contact Support',
      description: 'Get help from our team',
      icon: <MessageCircle className="w-6 h-6" />,
      link: '/contact',
      color: 'purple'
    },
    {
      title: 'User Community',
      description: 'Connect with other traders',
      icon: <Users className="w-6 h-6" />,
      link: '/community',
      color: 'orange'
    }
  ];

  const popularTopics = [
    'How to verify my account',
    'Setting up payment methods',
    'Improving quote acceptance rates',
    'Understanding lead quality scores',
    'Managing multiple projects',
    'Tax and invoice management'
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <HelpCircle className="w-16 h-16 text-blue-600 mx-auto mb-6" />
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Help & Support</h1>
            <p className="text-xl text-gray-600 mb-8">
              Find answers to your questions and get the help you need
            </p>
            
            {/* Search Bar */}
            <div className="max-w-2xl mx-auto">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search for help topics, features, or questions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Quick Actions */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {quickActions.map((action, index) => (
              <Link key={index} href={action.link} className="group">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow group-hover:border-gray-300">
                  <div className={`w-12 h-12 rounded-lg mb-4 flex items-center justify-center bg-${action.color}-100 text-${action.color}-600`}>
                    {action.icon}
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{action.title}</h3>
                  <p className="text-gray-600 text-sm">{action.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Categories Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-6">Browse by Category</h3>
              <div className="space-y-2">
                {categories.map((category) => {
                  const Icon = category.icon;
                  return (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`w-full text-left p-3 rounded-lg transition-colors ${
                        selectedCategory === category.id
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : 'hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <Icon className="w-5 h-5" />
                        <div className="flex-1">
                          <div className="font-medium">{category.name}</div>
                          <div className="text-sm text-gray-500">{category.count} articles</div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Popular Topics */}
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h4 className="font-semibold text-gray-900 mb-4">Popular Topics</h4>
                <div className="space-y-2">
                  {popularTopics.map((topic, index) => (
                    <button
                      key={index}
                      className="text-left text-sm text-blue-600 hover:text-blue-800 hover:underline"
                      onClick={() => setSearchTerm(topic)}
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Contact Support */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-6">
              <h3 className="font-semibold text-gray-900 mb-4">Still Need Help?</h3>
              <div className="space-y-3">
                <Link href="/contact" className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50">
                  <MessageCircle className="w-5 h-5 text-blue-600" />
                  <div>
                    <div className="font-medium text-gray-900">Live Chat</div>
                    <div className="text-sm text-gray-600">Mon-Fri 8AM-6PM</div>
                  </div>
                </Link>
                
                <Link href="/contact" className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50">
                  <Mail className="w-5 h-5 text-blue-600" />
                  <div>
                    <div className="font-medium text-gray-900">Email Support</div>
                    <div className="text-sm text-gray-600">&lt; 2 hour response</div>
                  </div>
                </Link>
                
                <Link href="/contact" className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50">
                  <Phone className="w-5 h-5 text-blue-600" />
                  <div>
                    <div className="font-medium text-gray-900">Phone Support</div>
                    <div className="text-sm text-gray-600">0161 123 4567</div>
                  </div>
                </Link>
              </div>
            </div>
          </div>

          {/* FAQ Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900">
                    {selectedCategory === 'all' 
                      ? 'Frequently Asked Questions' 
                      : categories.find(c => c.id === selectedCategory)?.name
                    }
                  </h2>
                  <span className="text-sm text-gray-500">
                    {filteredFAQs.length} {filteredFAQs.length === 1 ? 'result' : 'results'}
                  </span>
                </div>
                
                {searchTerm && (
                  <div className="mt-2 text-sm text-gray-600">
                    Searching for: <span className="font-medium">"{searchTerm}"</span>
                    <button
                      onClick={() => setSearchTerm('')}
                      className="ml-2 text-blue-600 hover:text-blue-800"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>

              <div className="divide-y divide-gray-200">
                {filteredFAQs.length === 0 ? (
                  <div className="p-8 text-center">
                    <FileQuestion className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="font-medium text-gray-900 mb-2">No results found</h3>
                    <p className="text-gray-600 mb-4">
                      Try adjusting your search terms or browse by category
                    </p>
                    <button
                      onClick={() => {
                        setSearchTerm('');
                        setSelectedCategory('all');
                      }}
                      className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Show all FAQs
                    </button>
                  </div>
                ) : (
                  filteredFAQs.map((faq) => (
                    <div key={faq.id} className="border-b border-gray-200 last:border-b-0">
                      <button
                        onClick={() => toggleFAQ(faq.id)}
                        className="w-full text-left p-6 hover:bg-gray-50 focus:bg-gray-50 focus:outline-none"
                      >
                        <div className="flex items-center justify-between">
                          <h3 className="font-medium text-gray-900 pr-4">{faq.question}</h3>
                          {expandedFAQs.has(faq.id) ? (
                            <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                          ) : (
                            <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
                          )}
                        </div>
                      </button>
                      
                      {expandedFAQs.has(faq.id) && (
                        <div className="px-6 pb-6">
                          <div className="prose prose-sm max-w-none text-gray-700 mb-4">
                            {faq.answer}
                          </div>
                          
                          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                            <div className="flex items-center space-x-4">
                              <span className="text-sm text-gray-500">Was this helpful?</span>
                              <button className="text-sm text-blue-600 hover:text-blue-800">
                                👍 Yes ({faq.helpful}%)
                              </button>
                              <button className="text-sm text-gray-500 hover:text-gray-700">
                                👎 No
                              </button>
                            </div>
                            
                            <div className="flex flex-wrap gap-2">
                              {faq.tags.map((tag, index) => (
                                <span
                                  key={index}
                                  className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Additional Resources */}
            <div className="mt-8">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Additional Resources</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <div className="flex items-start space-x-3">
                    <FileText className="w-6 h-6 text-blue-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">User Guides</h4>
                      <p className="text-gray-600 text-sm mb-3">
                        Comprehensive guides for getting the most out of our platform
                      </p>
                      <Link href="/guides" className="text-blue-600 hover:text-blue-800 text-sm font-medium inline-flex items-center">
                        Browse guides
                        <ExternalLink className="w-4 h-4 ml-1" />
                      </Link>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <div className="flex items-start space-x-3">
                    <Video className="w-6 h-6 text-blue-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Video Library</h4>
                      <p className="text-gray-600 text-sm mb-3">
                        Watch tutorials and tips from our team and successful traders
                      </p>
                      <Link href="/tutorials" className="text-blue-600 hover:text-blue-800 text-sm font-medium inline-flex items-center">
                        Watch videos
                        <ExternalLink className="w-4 h-4 ml-1" />
                      </Link>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <div className="flex items-start space-x-3">
                    <Users className="w-6 h-6 text-blue-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Community Forum</h4>
                      <p className="text-gray-600 text-sm mb-3">
                        Connect with other tradespeople and share experiences
                      </p>
                      <Link href="/community" className="text-blue-600 hover:text-blue-800 text-sm font-medium inline-flex items-center">
                        Join community
                        <ExternalLink className="w-4 h-4 ml-1" />
                      </Link>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="w-6 h-6 text-blue-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">System Status</h4>
                      <p className="text-gray-600 text-sm mb-3">
                        Check current system status and reported issues
                      </p>
                      <Link href="/status" className="text-blue-600 hover:text-blue-800 text-sm font-medium inline-flex items-center">
                        View status
                        <ExternalLink className="w-4 h-4 ml-1" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
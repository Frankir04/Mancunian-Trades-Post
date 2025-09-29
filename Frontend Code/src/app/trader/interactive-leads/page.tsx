"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
// import { useAuth } from '@/lib/auth';
import LeadInteraction from '@/components/LeadInteraction';
import ChatInterface from '@/components/ChatInterface';
import { 
  MessageCircle, 
  Filter, 
  SortDesc,
  Star,
  MapPin,
  DollarSign,
  Clock,
  Eye,
  Grid,
  List,
  X,
  ArrowLeft,
  Zap,
  Target
} from 'lucide-react';

// Temporary mock auth function until module resolution is fixed
const useAuth = () => ({
  user: {
    user_id: 'trader1',
    email: 'trader@example.com',
    full_name: 'John Trader',
    role: 'trader',
    trader_profile: {
      business_name: 'John\'s Services',
      trades: ['Plumbing', 'Electrical'],
      hourly_rate: 35,
      verification_status: 'verified',
      subscription_tier: 'professional',
      avg_rating: 4.8,
      total_jobs: 47
    }
  },
  isAuthenticated: true,
  isLoading: false
});

interface Lead {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  project_type: string;
  description: string;
  budget_min: number;
  budget_max: number;
  location: string;
  urgency: 'low' | 'medium' | 'high';
  created_at: string;
  status: 'new' | 'interested' | 'quoted' | 'contacted' | 'won' | 'lost';
  match_score?: number;
  images?: string[];
  requirements?: string[];
}

function InteractiveLeadsContent() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filteredLeads, setFilteredLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [selectedLeadForChat, setSelectedLeadForChat] = useState<string | null>(null);
  
  // Filter states
  const [filters, setFilters] = useState({
    urgency: '',
    budgetRange: '',
    location: '',
    projectType: '',
    status: '',
    minMatchScore: 0
  });
  
  // Sort states
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    loadLeads();
  }, []);

  useEffect(() => {
    applyFiltersAndSort();
  }, [leads, filters, sortBy, sortOrder]);

  // Check if we should open chat for a specific lead
  useEffect(() => {
    const chatLeadId = searchParams ? searchParams.get('chat') : null;
    if (chatLeadId) {
      setSelectedLeadForChat(chatLeadId);
      setShowChat(true);
    }
  }, [searchParams]);

  const loadLeads = async () => {
    try {
      setLoading(true);
      
      // Mock data for now - replace with real API call
      const mockLeads: Lead[] = [
        {
          id: 'lead_001',
          customer_name: 'Sarah Johnson',
          customer_email: 'sarah.johnson@email.com',
          customer_phone: '+44 161 234 5678',
          project_type: 'Bathroom Renovation',
          description: 'Complete bathroom renovation including new tiles, fixtures, and plumbing. Looking for a professional who can handle the entire project from start to finish. The bathroom is approximately 2m x 2.5m.',
          budget_min: 3000,
          budget_max: 5000,
          location: 'Didsbury, Manchester',
          urgency: 'medium',
          created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          status: 'new',
          match_score: 95,
          images: ['/api/placeholder/400/300', '/api/placeholder/400/300'],
          requirements: [
            'Licensed and insured contractor',
            'Experience with waterproofing',
            'References from recent projects',
            'Availability within 2 weeks'
          ]
        },
        {
          id: 'lead_002',
          customer_name: 'Mike Peters',
          customer_email: 'mike.peters@email.com',
          customer_phone: '+44 161 345 6789',
          project_type: 'Kitchen Electrical Work',
          description: 'Need electrical work for kitchen renovation. Installing new outlets, under-cabinet lighting, and upgrading the consumer unit. All work must be certified.',
          budget_min: 800,
          budget_max: 1200,
          location: 'Chorlton, Manchester',
          urgency: 'high',
          created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
          status: 'new',
          match_score: 88,
          requirements: [
            'NICEIC or NAPIT certified',
            'Part P compliance',
            'Same-day or next-day start',
            'Insurance certificate required'
          ]
        },
        {
          id: 'lead_003',
          customer_name: 'Emma Wilson',
          customer_email: 'emma.wilson@email.com',
          customer_phone: '+44 161 456 7890',
          project_type: 'Boiler Installation',
          description: 'Replace old boiler with a new combi boiler. House is a 3-bedroom semi-detached property. Looking for Gas Safe registered engineer.',
          budget_min: 2500,
          budget_max: 4000,
          location: 'Withington, Manchester',
          urgency: 'low',
          created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          status: 'new',
          match_score: 76,
          requirements: [
            'Gas Safe registered',
            'Warranty on installation',
            'Power flush service',
            'Flexible scheduling'
          ]
        },
        {
          id: 'lead_004',
          customer_name: 'David Thompson',
          customer_email: 'david.thompson@email.com',
          customer_phone: '+44 161 567 8901',
          project_type: 'Plumbing Repair',
          description: 'Urgent leak repair in bathroom. Water damage is getting worse. Need someone who can come out today if possible.',
          budget_min: 200,
          budget_max: 600,
          location: 'Fallowfield, Manchester',
          urgency: 'high',
          created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          status: 'new',
          match_score: 92,
          requirements: [
            'Emergency callout available',
            'Insurance for water damage',
            'Same-day service',
            'Transparent pricing'
          ]
        }
      ];

      setLeads(mockLeads);
    } catch (error) {
      console.error('Failed to load leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFiltersAndSort = () => {
    let filtered = [...leads];

    // Apply filters
    if (filters.urgency) {
      filtered = filtered.filter(lead => lead.urgency === filters.urgency);
    }
    if (filters.projectType) {
      filtered = filtered.filter(lead => lead.project_type.toLowerCase().includes(filters.projectType.toLowerCase()));
    }
    if (filters.location) {
      filtered = filtered.filter(lead => lead.location.toLowerCase().includes(filters.location.toLowerCase()));
    }
    if (filters.status) {
      filtered = filtered.filter(lead => lead.status === filters.status);
    }
    if (filters.minMatchScore > 0) {
      filtered = filtered.filter(lead => (lead.match_score || 0) >= filters.minMatchScore);
    }
    if (filters.budgetRange) {
      const [min, max] = filters.budgetRange.split('-').map(Number);
      filtered = filtered.filter(lead => 
        lead.budget_max >= min && lead.budget_min <= max
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: any = a[sortBy as keyof Lead];
      let bValue: any = b[sortBy as keyof Lead];

      if (sortBy === 'created_at') {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredLeads(filtered);
  };

  const handleLeadInteraction = (leadId: string, action: string, data?: any) => {
    // Update lead status based on action
    setLeads(prev => prev.map(lead => {
      if (lead.id === leadId) {
        switch (action) {
          case 'express_interest':
            return { ...lead, status: 'interested' as const };
          case 'reveal_contact':
            return { ...lead, status: 'contacted' as const };
          case 'submit_quote':
            return { ...lead, status: 'quoted' as const };
          default:
            return lead;
        }
      }
      return lead;
    }));
  };

  const handleStartChat = (leadId: string) => {
    setSelectedLeadForChat(leadId);
    setShowChat(true);
    
    // Update URL to include chat parameter
    const url = new URL(window.location.href);
    url.searchParams.set('chat', leadId);
    router.replace(url.pathname + url.search);
  };

  const closeChat = () => {
    setShowChat(false);
    setSelectedLeadForChat(null);
    
    // Remove chat parameter from URL
    const url = new URL(window.location.href);
    url.searchParams.delete('chat');
    router.replace(url.pathname + url.search);
  };

  const clearFilters = () => {
    setFilters({
      urgency: '',
      budgetRange: '',
      location: '',
      projectType: '',
      status: '',
      minMatchScore: 0
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600">Loading leads...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.back()}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-2xl font-bold text-gray-900">Interactive Leads</h1>
              <span className="bg-blue-100 text-blue-800 text-sm px-2 py-1 rounded-full">
                {filteredLeads.length} leads
              </span>
            </div>

            <div className="flex items-center space-x-3">
              {/* View Mode Toggle */}
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded ${viewMode === 'grid' ? 'bg-white shadow' : 'text-gray-500'}`}
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded ${viewMode === 'list' ? 'bg-white shadow' : 'text-gray-500'}`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>

              {/* Filter Toggle */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                <Filter className="w-4 h-4" />
                <span>Filters</span>
              </button>

              {/* Sort Dropdown */}
              <select
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [field, order] = e.target.value.split('-');
                  setSortBy(field);
                  setSortOrder(order as 'asc' | 'desc');
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="created_at-desc">Newest First</option>
                <option value="created_at-asc">Oldest First</option>
                <option value="match_score-desc">Best Match</option>
                <option value="budget_max-desc">Highest Budget</option>
                <option value="urgency-desc">Most Urgent</option>
              </select>

              {/* Chat Toggle */}
              <button
                onClick={() => setShowChat(!showChat)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
                  showChat 
                    ? 'bg-blue-600 text-white' 
                    : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className={`grid ${showChat ? 'grid-cols-3' : 'grid-cols-1'} gap-8`}>
          {/* Main Content */}
          <div className={showChat ? 'col-span-2' : 'col-span-1'}>
            {/* Filters Panel */}
            {showFilters && (
              <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Filters</h3>
                  <div className="flex space-x-2">
                    <button
                      onClick={clearFilters}
                      className="text-sm text-gray-500 hover:text-gray-700"
                    >
                      Clear all
                    </button>
                    <button
                      onClick={() => setShowFilters(false)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Urgency
                    </label>
                    <select
                      value={filters.urgency}
                      onChange={(e) => setFilters(prev => ({ ...prev, urgency: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">All</option>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Budget Range
                    </label>
                    <select
                      value={filters.budgetRange}
                      onChange={(e) => setFilters(prev => ({ ...prev, budgetRange: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Any Budget</option>
                      <option value="0-500">£0 - £500</option>
                      <option value="500-1000">£500 - £1,000</option>
                      <option value="1000-2500">£1,000 - £2,500</option>
                      <option value="2500-5000">£2,500 - £5,000</option>
                      <option value="5000-999999">£5,000+</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      value={filters.location}
                      onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
                      placeholder="Enter location"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Project Type
                    </label>
                    <input
                      type="text"
                      value={filters.projectType}
                      onChange={(e) => setFilters(prev => ({ ...prev, projectType: e.target.value }))}
                      placeholder="e.g. Plumbing"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Status
                    </label>
                    <select
                      value={filters.status}
                      onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">All Status</option>
                      <option value="new">New</option>
                      <option value="interested">Interested</option>
                      <option value="quoted">Quoted</option>
                      <option value="contacted">Contacted</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Min Match Score
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={filters.minMatchScore}
                      onChange={(e) => setFilters(prev => ({ ...prev, minMatchScore: Number(e.target.value) }))}
                      className="w-full"
                    />
                    <div className="text-xs text-gray-500 mt-1">
                      {filters.minMatchScore}%+
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Stats Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <div className="flex items-center">
                  <Target className="w-8 h-8 text-blue-500 mr-3" />
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {filteredLeads.filter(l => (l.match_score || 0) >= 80).length}
                    </p>
                    <p className="text-sm text-gray-600">High Match</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <div className="flex items-center">
                  <Zap className="w-8 h-8 text-red-500 mr-3" />
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {filteredLeads.filter(l => l.urgency === 'high').length}
                    </p>
                    <p className="text-sm text-gray-600">Urgent</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <div className="flex items-center">
                  <DollarSign className="w-8 h-8 text-green-500 mr-3" />
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      £{Math.round(filteredLeads.reduce((sum, l) => sum + l.budget_max, 0) / 1000)}k
                    </p>
                    <p className="text-sm text-gray-600">Total Value</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <div className="flex items-center">
                  <Eye className="w-8 h-8 text-purple-500 mr-3" />
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {filteredLeads.filter(l => l.status === 'new').length}
                    </p>
                    <p className="text-sm text-gray-600">Unviewed</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Leads Display */}
            {filteredLeads.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Target className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No leads found</h3>
                <p className="text-gray-500 mb-4">Try adjusting your filters or check back later for new leads.</p>
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className={`grid gap-6 ${
                viewMode === 'grid' 
                  ? 'grid-cols-1 lg:grid-cols-2' 
                  : 'grid-cols-1'
              }`}>
                {filteredLeads.map((lead) => (
                  <LeadInteraction
                    key={lead.id}
                    lead={lead}
                    onInteraction={handleLeadInteraction}
                    currentUserId={user?.user_id || 'trader_001'}
                    onStartChat={handleStartChat}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Chat Panel */}
          {showChat && (
            <div className="bg-white rounded-lg border border-gray-200 h-[calc(100vh-200px)]">
              <div className="flex items-center justify-between p-4 border-b border-gray-200">
                <h3 className="font-medium text-gray-900">Messages</h3>
                <button
                  onClick={closeChat}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="h-full">
                <ChatInterface
                  currentUserId={user?.user_id || 'trader_001'}
                  currentUserType="trader"
                  leadId={selectedLeadForChat || undefined}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function InteractiveLeadsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading leads...</p>
        </div>
      </div>
    }>
      <InteractiveLeadsContent />
    </Suspense>
  );
}
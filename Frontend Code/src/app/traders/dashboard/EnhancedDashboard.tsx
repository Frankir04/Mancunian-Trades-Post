'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { LoadingSpinner, SkeletonCard } from '../../components/ui/LoadingStates';
import { ErrorBoundary, ErrorFallback } from '../../components/ui/ErrorBoundary';
import { Button, ButtonGroup } from '../../components/ui/Button';
import { PageErrorBoundary } from '../../components/error-boundaries/AppErrorBoundaries';
import { useAPI, useErrorHandler, useGlobalErrorHandler } from '../../../lib/hooks/useErrorHandling';
import { useLogger } from '../../../lib/logger';

interface Lead {
  id: string;
  title: string;
  description: string;
  location: string;
  budget: number;
  category: string;
  urgency: 'low' | 'medium' | 'high';
  postedAt: string;
  deadline?: string;
  homeownerName: string;
  distance: number;
  matchScore: number;
}

interface Quote {
  id: string;
  jobId: string;
  jobTitle: string;
  amount: number;
  status: 'pending' | 'accepted' | 'rejected';
  submittedAt: string;
  homeownerName: string;
  location: string;
}

interface TraderStats {
  totalLeads: number;
  quotesSubmitted: number;
  quotesAccepted: number;
  averageMatchScore: number;
  completedJobs: number;
  rating: number;
}

function LeadCard({ lead }: { lead: Lead }) {
  const urgencyColors = {
    low: 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-red-100 text-red-800'
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            {lead.title}
          </h3>
          <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
            <span className="bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300 px-2 py-1 rounded-full">
              {lead.category}
            </span>
            <span className={`px-2 py-1 rounded-full ${urgencyColors[lead.urgency]}`}>
              {lead.urgency} urgency
            </span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-lg font-bold text-gray-900 dark:text-white">
            £{lead.budget.toLocaleString()}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {lead.matchScore}% match
          </div>
        </div>
      </div>
      
      <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-2">
        {lead.description}
      </p>
      
      <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
        <div>
          <span className="text-gray-500 dark:text-gray-400">Location:</span>
          <p className="text-gray-900 dark:text-white font-medium">
            {lead.location} ({lead.distance}km away)
          </p>
        </div>
        <div>
          <span className="text-gray-500 dark:text-gray-400">Posted:</span>
          <p className="text-gray-900 dark:text-white font-medium">
            {new Date(lead.postedAt).toLocaleDateString()}
          </p>
        </div>
      </div>
      
      <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="text-sm text-gray-500 dark:text-gray-400">
          by {lead.homeownerName}
        </div>
        
        <ButtonGroup>
          <Button variant="outline" size="small">
            View Details
          </Button>
          <Button variant="primary" size="small" asChild>
            <Link href={`/traders/leads/${lead.id}/quote`}>Submit Quote</Link>
          </Button>
        </ButtonGroup>
      </div>
    </div>
  );
}

function QuoteCard({ quote }: { quote: Quote }) {
  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300',
    accepted: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
    rejected: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          {quote.jobTitle}
        </h3>
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[quote.status]}`}>
          {quote.status.charAt(0).toUpperCase() + quote.status.slice(1)}
        </span>
      </div>
      
      <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
        <div>
          <span className="text-gray-500 dark:text-gray-400">Quote Amount:</span>
          <p className="text-lg font-bold text-gray-900 dark:text-white">£{quote.amount.toLocaleString()}</p>
        </div>
        <div>
          <span className="text-gray-500 dark:text-gray-400">Submitted:</span>
          <p className="text-gray-900 dark:text-white font-medium">
            {new Date(quote.submittedAt).toLocaleDateString()}
          </p>
        </div>
        <div>
          <span className="text-gray-500 dark:text-gray-400">Client:</span>
          <p className="text-gray-900 dark:text-white font-medium">{quote.homeownerName}</p>
        </div>
        <div>
          <span className="text-gray-500 dark:text-gray-400">Location:</span>
          <p className="text-gray-900 dark:text-white font-medium">{quote.location}</p>
        </div>
      </div>
      
      <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
        <Button variant="outline" size="small" asChild>
          <Link href={`/traders/quotes/${quote.id}`}>View Quote</Link>
        </Button>
      </div>
    </div>
  );
}

function StatsCard({ title, value, change, icon }: {
  title: string;
  value: string | number;
  change?: { value: number; type: 'increase' | 'decrease' };
  icon: React.ReactNode;
}) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {title}
          </p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {value}
          </p>
          {change && (
            <p className={`text-xs mt-1 ${
              change.type === 'increase' 
                ? 'text-green-600 dark:text-green-400' 
                : 'text-red-600 dark:text-red-400'
            }`}>
              {change.type === 'increase' ? '↗' : '↘'} {Math.abs(change.value)}% from last month
            </p>
          )}
        </div>
        <div className="text-blue-600 dark:text-blue-400">
          {icon}
        </div>
      </div>
    </div>
  );
}

function TraderDashboardContent() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [stats, setStats] = useState<TraderStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'leads' | 'quotes'>('leads');

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setError(null);

        const [leadsResponse, quotesResponse, statsResponse] = await Promise.all([
          fetch('/api/traders/leads'),
          fetch('/api/traders/quotes'),
          fetch('http://localhost:8000/api/quotes/analytics/overview')
        ]);

        if (!leadsResponse.ok || !quotesResponse.ok || !statsResponse.ok) {
          throw new Error('Failed to load dashboard data');
        }

        const [leadsData, quotesData, statsData] = await Promise.all([
          leadsResponse.json(),
          quotesResponse.json(),
          statsResponse.json()
        ]);

        setLeads(leadsData.leads || []);
        setQuotes(quotesData.quotes || []);
        setStats(statsData);
      } catch (err) {
        console.error('Dashboard error:', err);
        setError(err instanceof Error ? err.message : 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        {/* Stats Loading */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <SkeletonCard key={i} className="h-32" />
          ))}
        </div>
        
        {/* Content Loading */}
        <div className="space-y-4">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-48" />
          <div className="grid gap-6">
            {[...Array(3)].map((_, i) => (
              <SkeletonCard key={i} className="h-48" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorFallback 
        error={new Error(error)} 
        onRetry={() => window.location.reload()} 
      />
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-lg p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Welcome back, Trader!</h1>
        <p className="text-green-100">
          Find new leads, manage your quotes, and grow your business in Greater Manchester.
        </p>
        <div className="mt-4 flex gap-3">
          <Button variant="secondary">
            Browse New Leads
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/traders/profile">Update Profile</Link>
          </Button>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Available Leads"
            value={stats.totalLeads}
            change={{ value: 8, type: 'increase' }}
            icon={
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            }
          />
          <StatsCard
            title="Quotes Submitted"
            value={stats.quotesSubmitted}
            change={{ value: 12, type: 'increase' }}
            icon={
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
              </svg>
            }
          />
          <StatsCard
            title="Success Rate"
            value={`${Math.round((stats.quotesAccepted / stats.quotesSubmitted) * 100)}%`}
            change={{ value: 5, type: 'increase' }}
            icon={
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
          />
          <StatsCard
            title="Rating"
            value={`${stats.rating}/5`}
            change={{ value: 2, type: 'increase' }}
            icon={
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            }
          />
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex space-x-8">
          <button
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'leads'
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
            onClick={() => setActiveTab('leads')}
          >
            New Leads ({leads.length})
          </button>
          <button
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'quotes'
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
            onClick={() => setActiveTab('quotes')}
          >
            My Quotes ({quotes.length})
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'leads' ? (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Available Leads
            </h2>
            <Button variant="outline" asChild>
              <Link href="/traders/leads">View All Leads</Link>
            </Button>
          </div>

          {leads.length === 0 ? (
            <div className="text-center py-12">
              <svg className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-white">
                No leads available
              </h3>
              <p className="mt-2 text-gray-500 dark:text-gray-400">
                Check back later for new opportunities that match your skills.
              </p>
            </div>
          ) : (
            <div className="grid gap-6">
              {leads.slice(0, 3).map(lead => (
                <LeadCard key={lead.id} lead={lead} />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Your Quotes
            </h2>
            <Button variant="outline" asChild>
              <Link href="/traders/quotes">View All Quotes</Link>
            </Button>
          </div>

          {quotes.length === 0 ? (
            <div className="text-center py-12">
              <svg className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-white">
                No quotes submitted yet
              </h3>
              <p className="mt-2 text-gray-500 dark:text-gray-400">
                Start browsing leads and submit your first quote to get started.
              </p>
              <div className="mt-6">
                <Button asChild>
                  <Link href="/traders/leads">Browse Leads</Link>
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid gap-6">
              {quotes.slice(0, 4).map(quote => (
                <QuoteCard key={quote.id} quote={quote} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Button variant="outline" className="justify-start" asChild>
            <Link href="/traders/leads">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Browse Leads
            </Link>
          </Button>
          <Button variant="outline" className="justify-start" asChild>
            <Link href="/traders/profile">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Update Profile
            </Link>
          </Button>
          <Button variant="outline" className="justify-start" asChild>
            <Link href="/traders/tools">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              </svg>
              Business Tools
            </Link>
          </Button>
          <Button variant="outline" className="justify-start" asChild>
            <Link href="/pricing">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Pricing
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function EnhancedTraderDashboard() {
  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <TraderDashboardContent />
        </div>
      </div>
    </ErrorBoundary>
  );
}
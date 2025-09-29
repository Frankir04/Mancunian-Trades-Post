'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { LoadingSpinner, SkeletonCard } from '../../components/ui/LoadingStates';
import { ErrorBoundary, ErrorFallback } from '../../components/ui/ErrorBoundary';
import { Button, ButtonGroup } from '../../components/ui/Button';
import { PageErrorBoundary } from '../../components/error-boundaries/AppErrorBoundaries';
import { useAPI, useErrorHandler, useGlobalErrorHandler } from '../../../lib/hooks/useErrorHandling';
import { useLogger } from '../../../lib/logger';

interface Job {
  id: string;
  title: string;
  description: string;
  location: string;
  budget: number;
  status: 'draft' | 'active' | 'completed' | 'cancelled';
  quotes: number;
  createdAt: string;
  updatedAt: string;
}

interface DashboardStats {
  totalJobs: number;
  activeJobs: number;
  totalQuotes: number;
  completedJobs: number;
}

function JobCard({ job }: { job: Job }) {
  const statusColors = {
    draft: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
    active: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300',
    completed: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
    cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          {job.title}
        </h3>
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[job.status]}`}>
          {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
        </span>
      </div>
      
      <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-2">
        {job.description}
      </p>
      
      <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
        <div>
          <span className="text-gray-500 dark:text-gray-400">Location:</span>
          <p className="text-gray-900 dark:text-white font-medium">{job.location}</p>
        </div>
        <div>
          <span className="text-gray-500 dark:text-gray-400">Budget:</span>
          <p className="text-gray-900 dark:text-white font-medium">£{job.budget.toLocaleString()}</p>
        </div>
      </div>
      
      <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="text-sm text-gray-500 dark:text-gray-400">
          {job.quotes} quote{job.quotes !== 1 ? 's' : ''}
        </div>
        
        <ButtonGroup>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/homeowners/jobs/${job.id}`}>View</Link>
          </Button>
          {job.status === 'draft' && (
            <Button variant="default" size="sm" asChild>
              <Link href={`/homeowners/jobs/${job.id}/edit`}>Edit</Link>
            </Button>
          )}
        </ButtonGroup>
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

function HomeownerDashboardContent() {
  const [filter, setFilter] = useState<'all' | 'active' | 'draft' | 'completed'>('all');
  const logger = useLogger('HomeownerDashboard');
  const handleError = useErrorHandler('HomeownerDashboard');
  
  useGlobalErrorHandler('HomeownerDashboard');

  // Use the new API hooks for better error handling
  const { 
    data: jobsData, 
    loading: jobsLoading, 
    error: jobsError, 
    refetch: refetchJobs 
  } = useAPI<{jobs: Job[]}>('/api/homeowners/jobs', {}, 'HomeownerDashboard');

  const { 
    data: statsData, 
    loading: statsLoading, 
    error: statsError, 
    refetch: refetchStats 
  } = useAPI<DashboardStats>('/api/homeowners/stats', {}, 'HomeownerDashboard');

  const jobs = jobsData?.jobs || [];
  const stats = statsData;
  const loading = jobsLoading || statsLoading;
  const error = jobsError || statsError;

  // Log filter changes
  useEffect(() => {
    logger.userAction('filter-changed', {
      action: 'filterJobs',
      metadata: { filter, totalJobs: jobs.length }
    });
  }, [filter, jobs.length, logger]);

  const filteredJobs = jobs.filter(job => 
    filter === 'all' || job.status === filter
  );

  if (loading) {
    return (
      <div className="space-y-6">
        {/* Stats Loading */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <SkeletonCard key={i} className="h-32" />
          ))}
        </div>
        
        {/* Jobs Loading */}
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
        error={error} 
        onRetry={() => {
          refetchJobs();
          refetchStats();
        }} 
      />
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Welcome back!</h1>
        <p className="text-blue-100">
          Manage your job postings and connect with trusted traders in Greater Manchester.
        </p>
        <div className="mt-4">
          <Button variant="secondary" asChild>
            <Link href="/homeowners/jobs/new">Post New Job</Link>
          </Button>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Total Jobs"
            value={stats.totalJobs}
            change={{ value: 12, type: 'increase' }}
            icon={
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            }
          />
          <StatsCard
            title="Active Jobs"
            value={stats.activeJobs}
            change={{ value: 8, type: 'increase' }}
            icon={
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            }
          />
          <StatsCard
            title="Total Quotes"
            value={stats.totalQuotes}
            change={{ value: 15, type: 'increase' }}
            icon={
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
              </svg>
            }
          />
          <StatsCard
            title="Completed Jobs"
            value={stats.completedJobs}
            change={{ value: 5, type: 'increase' }}
            icon={
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
          />
        </div>
      )}

      {/* Jobs Section */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Your Jobs
          </h2>
          
          {/* Filter Buttons */}
          <ButtonGroup>
            <Button
              variant={filter === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('all')}
            >
              All ({jobs.length})
            </Button>
            <Button
              variant={filter === 'active' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('active')}
            >
              Active ({jobs.filter(j => j.status === 'active').length})
            </Button>
            <Button
              variant={filter === 'draft' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('draft')}
            >
              Drafts ({jobs.filter(j => j.status === 'draft').length})
            </Button>
            <Button
              variant={filter === 'completed' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('completed')}
            >
              Completed ({jobs.filter(j => j.status === 'completed').length})
            </Button>
          </ButtonGroup>
        </div>

        {filteredJobs.length === 0 ? (
          <div className="text-center py-12">
            <svg className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-white">
              No jobs found
            </h3>
            <p className="mt-2 text-gray-500 dark:text-gray-400">
              {filter === 'all' 
                ? "You haven't posted any jobs yet. Get started by posting your first job."
                : `You don't have any ${filter} jobs.`
              }
            </p>
            {filter === 'all' && (
              <div className="mt-6">
                <Button asChild>
                  <Link href="/homeowners/jobs/new">Post Your First Job</Link>
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid gap-6">
            {filteredJobs.map(job => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Button variant="outline" className="justify-start" asChild>
            <Link href="/homeowners/jobs/new">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Post New Job
            </Link>
          </Button>
          <Button variant="outline" className="justify-start" asChild>
            <Link href="/traders">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Browse Traders
            </Link>
          </Button>
          <Button variant="outline" className="justify-start" asChild>
            <Link href="/areas">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              </svg>
              Service Areas
            </Link>
          </Button>
          <Button variant="outline" className="justify-start" asChild>
            <Link href="/faq">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Help & FAQ
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function EnhancedHomeownerDashboard() {
  return (
    <PageErrorBoundary pageName="HomeownerDashboard">
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <HomeownerDashboardContent />
        </div>
      </div>
    </PageErrorBoundary>
  );
}
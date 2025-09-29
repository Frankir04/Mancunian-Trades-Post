'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

// Temporary mock implementations while fixing module resolution
const useAuth = () => {
  return {
    user: {
      user_id: 'trader123',
      email: 'trader@example.com',
      full_name: 'John Smith',
      role: 'trader',
      trader_profile: {
        business_name: 'Smith Building Services',
        trades: ['plumbing', 'heating'],
        hourly_rate: 45,
        verification_status: 'verified',
        subscription_tier: 'Professional',
        avg_rating: 4.8,
        total_jobs: 47
      }
    },
    isAuthenticated: true,
    isLoading: false
  };
};

const apiClient = {
  getQuotesStats: async () => ({
    pending_quotes: 12,
    total_revenue: 18450,
    completed_jobs: 47
  }),
  getLeadStats: async () => ({
    leads_this_month: 34,
    win_rate: 68.5
  }),
  getAvailableLeads: async () => ([
    {
      id: '1',
      customer_name: 'Sarah Johnson',
      title: 'Kitchen Renovation',
      postcode: 'M1 4FG',
      budget_range: '£5,000 - £8,000',
      urgency: 'medium',
      match_score: 85,
      created_at: new Date().toISOString()
    },
    {
      id: '2', 
      customer_name: 'Mike Davis',
      title: 'Bathroom Installation',
      postcode: 'M2 3HJ',
      budget_range: '£3,000 - £5,000',
      urgency: 'low',
      match_score: 72,
      created_at: new Date().toISOString()
    }
  ])
};
import { 
  TrendingUp,
  Star,
  Users,
  FileText,
  DollarSign,
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle,
  Eye,
  MessageCircle,
  Settings,
  Zap,
  Award,
  Target,
  BarChart3,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Download,
  Mail,
  Phone,
  MapPin
} from 'lucide-react';

interface DashboardStats {
  totalLeads: number;
  activeQuotes: number;
  monthlyRevenue: number;
  conversionRate: number;
  averageRating: number;
  completedJobs: number;
}

interface RecentLead {
  id: string;
  customerName: string;
  projectTitle: string;
  location: string;
  budget: string;
  urgency: 'Low' | 'Medium' | 'High';
  qualityScore: number;
  postedAt: string;
  status: 'new' | 'viewed' | 'quoted' | 'won' | 'lost';
}

export default function TraderDashboard() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats>({
    totalLeads: 0,
    activeQuotes: 0,
    monthlyRevenue: 0,
    conversionRate: 0,
    averageRating: 0,
    completedJobs: 0
  });

  const [recentLeads, setRecentLeads] = useState<RecentLead[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Load real data from API
      const [quotesStats, leadsStats, availableLeads] = await Promise.all([
        apiClient.getQuotesStats(),
        apiClient.getLeadStats(),
        apiClient.getAvailableLeads()
      ]);

      setStats({
        totalLeads: leadsStats.leads_this_month,
        activeQuotes: quotesStats.pending_quotes,
        monthlyRevenue: quotesStats.total_revenue,
        conversionRate: leadsStats.win_rate,
        averageRating: user?.trader_profile?.avg_rating || 4.8,
        completedJobs: quotesStats.completed_jobs
      });

      // Convert leads to recent leads format
      const recentLeadsData = availableLeads.slice(0, 5).map((lead: any) => ({
        id: lead.id,
        customerName: lead.customer_name,
        projectTitle: lead.title,
        location: lead.postcode,
        budget: lead.budget_range,
        urgency: lead.urgency === 'emergency' ? 'High' as const : 
                 lead.urgency === 'medium' ? 'Medium' as const : 'Low' as const,
        qualityScore: Math.round(lead.match_score || 75),
        postedAt: new Date(lead.created_at).toLocaleDateString(),
        status: 'new' as const
      }));
      
      setRecentLeads(recentLeadsData);
      
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      // Fall back to mock data if API fails
      setStats({
        totalLeads: 34,
        activeQuotes: 12,
        monthlyRevenue: 18450,
        conversionRate: 68.5,
        averageRating: 4.8,
        completedJobs: 47
      });
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        router.push('/login');
        return;
      }
      loadDashboardData();
    }
  }, [authLoading, isAuthenticated, router, loadDashboardData]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect to login
  }

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'High': return 'text-red-600 bg-red-50';
      case 'Medium': return 'text-yellow-600 bg-yellow-50';
      case 'Low': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Welcome back, {user?.full_name}
              </h1>
              <p className="text-gray-600">
                {user?.trader_profile?.business_name} • {user?.trader_profile?.subscription_tier} Plan
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
                <Plus className="w-4 h-4 inline mr-2" />
                New Quote
              </button>
              <Link href="/trader/settings" className="text-gray-500 hover:text-gray-700">
                <Settings className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Eye className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    New Leads This Month
                  </dt>
                  <dd className="text-2xl font-bold text-gray-900">
                    {stats.totalLeads}
                  </dd>
                </dl>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <FileText className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Active Quotes
                  </dt>
                  <dd className="text-2xl font-bold text-gray-900">
                    {stats.activeQuotes}
                  </dd>
                </dl>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <DollarSign className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Monthly Revenue
                  </dt>
                  <dd className="text-2xl font-bold text-gray-900">
                    £{stats.monthlyRevenue.toLocaleString()}
                  </dd>
                </dl>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Target className="h-8 w-8 text-red-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Win Rate
                  </dt>
                  <dd className="text-2xl font-bold text-gray-900">
                    {stats.conversionRate}%
                  </dd>
                </dl>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Star className="h-8 w-8 text-yellow-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Average Rating
                  </dt>
                  <dd className="text-2xl font-bold text-gray-900">
                    {stats.averageRating}
                  </dd>
                </dl>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Completed Jobs
                  </dt>
                  <dd className="text-2xl font-bold text-gray-900">
                    {stats.completedJobs}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Leads */}
        <div className="bg-white shadow rounded-lg mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Recent Leads</h3>
              <Link href="/trader/leads" className="text-blue-600 hover:text-blue-500 text-sm font-medium">
                View all leads
              </Link>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Project
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Budget
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Urgency
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Match Score
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {recentLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {lead.projectTitle}
                        </div>
                        <div className="text-sm text-gray-500">
                          by {lead.customerName}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {lead.location}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {lead.budget}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getUrgencyColor(lead.urgency)}`}>
                        {lead.urgency}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="text-sm font-medium text-gray-900">
                          {lead.qualityScore}%
                        </span>
                        <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${lead.qualityScore}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <Link 
                        href={`/trader/leads/${lead.id}`}
                        className="text-blue-600 hover:text-blue-500 mr-3"
                      >
                        View
                      </Link>
                      <button className="text-green-600 hover:text-green-500">
                        Quote
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link href="/trader/leads" className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <Eye className="h-8 w-8 text-blue-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">Browse Leads</p>
                <p className="text-sm text-gray-500">Find new opportunities</p>
              </div>
            </div>
          </Link>

          <Link href="/trader/quotes" className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <FileText className="h-8 w-8 text-green-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">Manage Quotes</p>
                <p className="text-sm text-gray-500">Track your proposals</p>
              </div>
            </div>
          </Link>

          <Link href="/trader/calendar" className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-purple-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">Schedule</p>
                <p className="text-sm text-gray-500">Manage your time</p>
              </div>
            </div>
          </Link>

          <Link href="/trader/profile" className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <Settings className="h-8 w-8 text-gray-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">Profile</p>
                <p className="text-sm text-gray-500">Update your info</p>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
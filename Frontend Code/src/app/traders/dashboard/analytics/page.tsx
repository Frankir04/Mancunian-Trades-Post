'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Progress } from '../../../components/ui/Progress';
import { Separator } from '../../../components/ui/Separator';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart
} from 'recharts';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  PoundSterling, 
  Clock, 
  Target, 
  AlertTriangle,
  Lightbulb,
  Activity,
  Zap,
  Shield,
  Lock,
  Sparkles,
  Eye,
  Brain
} from 'lucide-react';
import { AIAnalyticsEngine, AnalyticsMetric, JobAnalytics } from '@/lib/ai-analytics-engine';
import { hasSubscriptionAccess, getCurrentSubscription } from '@/lib/subscriptions';

const COLORS = ['#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#8b5cf6', '#06b6d4', '#f97316'];

export default function AnalyticsDashboardPage() {
  const [subscriptionTier, setSubscriptionTier] = useState<'Starter' | 'Pro' | 'Elite'>('Starter');
  const [hasAccess, setHasAccess] = useState(false);
  const [analytics, setAnalytics] = useState<any>(null);
  const [realtimeData, setRealtimeData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Load subscription and analytics data
  useEffect(() => {
    async function loadData() {
      try {
        const subscription = await getCurrentSubscription();
        const tier = subscription?.tier || 'Starter';
        setSubscriptionTier(tier);
        setHasAccess(hasSubscriptionAccess('ANALYTICS_DASHBOARD', tier));

        if (hasSubscriptionAccess('ANALYTICS_DASHBOARD', tier)) {
          const analyticsData = AIAnalyticsEngine.generateAnalytics(tier);
          setAnalytics(analyticsData);
        }
      } catch (error) {
        console.error('Error loading analytics:', error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  // Realtime updates for Elite users
  useEffect(() => {
    if (subscriptionTier === 'Elite' && hasAccess) {
      const interval = setInterval(() => {
        const update = AIAnalyticsEngine.generateRealtimeUpdate();
        setRealtimeData(update);
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [subscriptionTier, hasAccess]);

  const getMetricIcon = (metricId: string) => {
    switch (metricId) {
      case 'total_jobs': return <Users className="h-4 w-4" />;
      case 'completion_rate': return <Target className="h-4 w-4" />;
      case 'avg_job_value': return <PoundSterling className="h-4 w-4" />;
      case 'customer_satisfaction': return <Sparkles className="h-4 w-4" />;
      case 'ai_match_accuracy': return <Brain className="h-4 w-4" />;
      case 'revenue_growth': return <TrendingUp className="h-4 w-4" />;
      case 'market_share': return <BarChart3 className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getMetricColor = (trend: string) => {
    switch (trend) {
      case 'up': return 'text-green-600';
      case 'down': return 'text-red-600';
      case 'stable': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center gap-3 mb-8">
          <BarChart3 className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
            <p className="text-gray-600">Loading analytics data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center gap-3 mb-8">
          <BarChart3 className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
            <p className="text-gray-600">Business intelligence and performance insights</p>
          </div>
        </div>

        <Card className="max-w-2xl mx-auto">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              <Lock className="h-6 w-6 text-gray-400" />
              Premium Feature
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-gray-600">
              The Analytics Dashboard is available on Pro and Elite plans.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div className="text-left space-y-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <Shield className="h-4 w-4 text-blue-600" />
                  Pro Features
                </h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Job performance metrics</li>
                  <li>• Matching analytics</li>
                  <li>• Business insights</li>
                  <li>• Monthly trend analysis</li>
                </ul>
              </div>
              <div className="text-left space-y-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-purple-600" />
                  Elite Features
                </h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Predictive analytics</li>
                  <li>• Market forecasting</li>
                  <li>• Real-time monitoring</li>
                  <li>• Advanced AI insights</li>
                </ul>
              </div>
            </div>
            <Button asChild className="mt-6">
              <a href="/pricing">
                Upgrade to unlock
              </a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <BarChart3 className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
            <p className="text-gray-600">
              {subscriptionTier === 'Elite' 
                ? 'Advanced business intelligence with predictive analytics' 
                : 'Business performance insights and trends'
              }
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {realtimeData && (
            <Badge variant="outline" className="text-xs">
              <Activity className="h-3 w-3 mr-1" />
              Live
            </Badge>
          )}
          <Badge variant="outline" className="text-sm">
            {subscriptionTier} Plan
          </Badge>
        </div>
      </div>

      {/* Real-time Status - Elite Only */}
      {subscriptionTier === 'Elite' && realtimeData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Zap className="h-5 w-5 text-yellow-500" />
              Real-time Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{realtimeData.activeJobs}</div>
                <div className="text-sm text-gray-600">Active Jobs</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{realtimeData.newMatches}</div>
                <div className="text-sm text-gray-600">New Matches</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{realtimeData.recentCompletions}</div>
                <div className="text-sm text-gray-600">Completions</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">{realtimeData.systemHealth.toFixed(1)}%</div>
                <div className="text-sm text-gray-600">System Health</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {analytics?.metrics?.map((metric: AnalyticsMetric) => (
          <Card key={metric.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{metric.name}</CardTitle>
              <div className="text-gray-500">
                {getMetricIcon(metric.id)}
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metric.value}
                <span className="text-sm font-normal text-gray-600 ml-1">{metric.unit}</span>
              </div>
              <div className={`text-xs ${getMetricColor(metric.trend)} flex items-center gap-1 mt-1`}>
                <TrendingUp className="h-3 w-3" />
                {metric.change > 0 ? '+' : ''}{metric.change}% from last {metric.period}
              </div>
              <Progress 
                value={metric.confidence * 100} 
                className="mt-2 h-1"
              />
              <div className="text-xs text-gray-500 mt-1">
                {Math.round(metric.confidence * 100)}% confidence
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Revenue Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={analytics?.jobAnalytics?.monthlyTrends || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value: number) => [`£${value}`, 'Revenue']} />
                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Job Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Jobs by Trade</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={Object.entries(analytics?.jobAnalytics?.jobsByTrade || {}).map(([trade, count]) => ({
                    name: trade,
                    value: count
                  }))}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={(props: any) => `${props.name} (${(props.percent * 100).toFixed(0)}%)`}
                >
                  {Object.entries(analytics?.jobAnalytics?.jobsByTrade || {}).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Pro+ Features */}
      {subscriptionTier !== 'Starter' && (
        <>
          {/* Matching Analytics */}
          {analytics?.matchingAnalytics && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Matching Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-4">
                    <div>
                      <div className="text-2xl font-bold text-blue-600">
                        {analytics.matchingAnalytics.matchSuccessRate}%
                      </div>
                      <div className="text-sm text-gray-600">Match Success Rate</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-green-600">
                        {analytics.matchingAnalytics.averageMatchScore}/10
                      </div>
                      <div className="text-sm text-gray-600">Average Match Score</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-purple-600">
                        +{analytics.matchingAnalytics.aiMatchingBoost}%
                      </div>
                      <div className="text-sm text-gray-600">AI Matching Boost</div>
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <h4 className="font-medium mb-3">Top Match Factors</h4>
                    <div className="space-y-2">
                      {analytics.matchingAnalytics.topMatchFactors.map((factor: string, index: number) => (
                        <div key={index} className="text-sm text-gray-600">
                          {index + 1}. {factor}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Business Insights */}
          {analytics?.businessInsights && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-green-600" />
                    Key Trends
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.businessInsights.keyTrends.map((trend: any, index: number) => (
                      <div key={index} className="border rounded-lg p-3">
                        <div className="flex items-start justify-between mb-2">
                          <div className="font-medium text-sm">{trend.trend}</div>
                          <Badge 
                            variant={trend.impact === 'positive' ? 'default' : trend.impact === 'negative' ? 'destructive' : 'secondary'}
                            className="text-xs"
                          >
                            {trend.impact}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-600 mb-2">{trend.description}</p>
                        {trend.recommendation && (
                          <div className="text-xs bg-blue-50 p-2 rounded">
                            <strong>Recommendation:</strong> {trend.recommendation}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-yellow-600" />
                    Opportunities & Risks
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium text-sm mb-2 text-green-600">Opportunities</h4>
                      {analytics.businessInsights.opportunities.slice(0, 2).map((opp: any, index: number) => (
                        <div key={index} className="bg-green-50 border border-green-200 rounded-lg p-3 mb-2">
                          <div className="font-medium text-sm">{opp.opportunity}</div>
                          <div className="text-xs text-gray-600 mt-1">
                            Value: £{opp.potentialValue.toLocaleString()} | {opp.timeframe}
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <Separator />
                    
                    <div>
                      <h4 className="font-medium text-sm mb-2 text-red-600">Risks</h4>
                      {analytics.businessInsights.risks.slice(0, 2).map((risk: any, index: number) => (
                        <div key={index} className="bg-red-50 border border-red-200 rounded-lg p-3 mb-2">
                          <div className="font-medium text-sm">{risk.risk}</div>
                          <div className="text-xs text-gray-600 mt-1">
                            {risk.mitigation}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </>
      )}

      {/* Elite Features */}
      {subscriptionTier === 'Elite' && analytics?.predictiveAnalytics && (
        <>
          {/* Demand Forecast */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-purple-600" />
                Demand Forecast
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.predictiveAnalytics.demandForecast.map((forecast: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-medium capitalize">{forecast.trade}</div>
                      <div className="text-sm text-gray-600">
                        Current: {forecast.currentDemand} jobs | 
                        Predicted: {forecast.predictedDemand} jobs
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-lg">
                        {((forecast.predictedDemand / forecast.currentDemand - 1) * 100).toFixed(0)}%
                      </div>
                      <div className="text-xs text-gray-600">
                        {Math.round(forecast.confidence * 100)}% confidence
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Market Opportunities */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5 text-blue-600" />
                Market Opportunities
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analytics.predictiveAnalytics.marketOpportunities.map((opp: any, index: number) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="font-medium">{opp.area}</div>
                        <div className="text-sm text-gray-600">{opp.opportunity}</div>
                      </div>
                      <Badge variant="outline" className="text-sm">
                        Score: {opp.score}/10
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-600">{opp.reasoning}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* AI Insights */}
      {analytics && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-blue-600" />
              AI Insights & Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium mb-3">Data Insights</h4>
                <div className="space-y-2">
                  {AIAnalyticsEngine.generateAIInsights(analytics.jobAnalytics, analytics.matchingAnalytics).map((insight: string, index: number) => (
                    <div key={index} className="text-sm text-gray-700 bg-blue-50 p-3 rounded-lg">
                      {insight}
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-3">Recommendations</h4>
                <div className="space-y-2">
                  {AIAnalyticsEngine.generateRecommendations(subscriptionTier, analytics).map((rec: string, index: number) => (
                    <div key={index} className="text-sm text-gray-700 bg-green-50 p-3 rounded-lg">
                      {rec}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Upgrade Prompt */}
      {subscriptionTier !== 'Elite' && (
        <Card className="border-dashed">
          <CardContent className="text-center py-8">
            <Sparkles className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <h3 className="font-semibold mb-2">
              {subscriptionTier === 'Starter' 
                ? 'Unlock Advanced Analytics'
                : 'Upgrade to Elite for Predictive Intelligence'
              }
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              {subscriptionTier === 'Starter' 
                ? 'Get detailed insights, matching analytics, and business intelligence.'
                : 'Access market forecasting, demand prediction, and real-time monitoring.'
              }
            </p>
            <Button asChild variant="outline">
              <a href="/pricing">
                {subscriptionTier === 'Starter' ? 'Upgrade to Pro' : 'Upgrade to Elite'}
              </a>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
'use client'

import { useState, useEffect } from 'react';
import { FEATURE_FLAGS, calculateBusinessStats, getPhaseRecommendations, projectRevenue, BusinessStats } from '@/config/features';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  Target, 
  AlertCircle, 
  CheckCircle,
  Clock,
  Lightbulb
} from 'lucide-react';

export default function BusinessDashboard() {
  // Mock data - replace with real data from your backend
  const [stats, setStats] = useState<BusinessStats>({
    activeTraders: 12,
    monthlyJobVolume: 2400,
    monthlyRevenue: 192,
    totalJobs: 8,
    averageJobValue: 300,
    readyForSubscriptions: false,
    readyForAI: false,
    readyForInsurance: false,
    readyForHiring: false
  });

  const recommendations = getPhaseRecommendations(stats);
  const projections = projectRevenue(stats);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Business Dashboard</h1>
        <p className="text-gray-600">Track your progress and see when to enable advanced features</p>
      </div>

      {/* Current Phase Status */}
      <Card className="mb-8 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-blue-600" />
            Current Phase: {recommendations.currentPhase === 1 ? 'Solo Launch' : recommendations.currentPhase === 2 ? 'Growth Mode' : 'Scale Phase'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-2 text-gray-900">Next Milestone</h3>
              <p className="text-gray-700 mb-4">{recommendations.nextMilestone}</p>
              <p className="text-sm text-gray-600">Estimated time: {recommendations.estimatedTimeToNext}</p>
            </div>
            <div>
              <h3 className="font-semibold mb-2 text-gray-900">Recommended Actions</h3>
              <ul className="text-sm space-y-1">
                {recommendations.recommendedActions.map((action, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    {action}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <Users className="h-4 w-4" />
              Active Traders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{stats.activeTraders}</div>
            <p className="text-sm text-gray-500">Need 50 for subscriptions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Monthly Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">£{stats.monthlyRevenue.toLocaleString()}</div>
            <p className="text-sm text-gray-500">Need £5k for Phase 2</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Job Volume
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">£{stats.monthlyJobVolume.toLocaleString()}</div>
            <p className="text-sm text-gray-500">{stats.totalJobs} jobs completed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Average Job Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">£{stats.averageJobValue}</div>
            <p className="text-sm text-gray-500">Industry average</p>
          </CardContent>
        </Card>
      </div>

      {/* Feature Readiness */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-yellow-600" />
            Feature Readiness
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <h3 className="font-medium">Subscription Tiers</h3>
                  <p className="text-sm text-gray-500">Pro (£29.99) & Elite (£99.99) plans</p>
                </div>
                {stats.readyForSubscriptions ? (
                  <Badge variant="default" className="bg-green-100 text-green-800">Ready</Badge>
                ) : (
                  <Badge variant="secondary">Need {50 - stats.activeTraders} more traders</Badge>
                )}
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <h3 className="font-medium">AI Quote Builder</h3>
                  <p className="text-sm text-gray-500">Advanced quote generation</p>
                </div>
                {stats.readyForAI ? (
                  <Badge variant="default" className="bg-green-100 text-green-800">Ready</Badge>
                ) : (
                  <Badge variant="secondary">Need {100 - stats.activeTraders} more traders</Badge>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <h3 className="font-medium">Insurance Marketplace</h3>
                  <p className="text-sm text-gray-500">Requires FCA license + £15k revenue</p>
                </div>
                {stats.readyForInsurance ? (
                  <Badge variant="default" className="bg-green-100 text-green-800">Ready</Badge>
                ) : (
                  <Badge variant="secondary">Need £{(15000 - stats.monthlyRevenue).toLocaleString()} more revenue</Badge>
                )}
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <h3 className="font-medium">Hire First Employee</h3>
                  <p className="text-sm text-gray-500">Customer support or sales</p>
                </div>
                {stats.readyForHiring ? (
                  <Badge variant="default" className="bg-green-100 text-green-800">Ready</Badge>
                ) : (
                  <Badge variant="secondary">Need £{(25000 - stats.monthlyRevenue).toLocaleString()} revenue</Badge>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Revenue Projections */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-600" />
            Revenue Projections
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-lg font-semibold text-gray-900">£{Math.round(projections.month6).toLocaleString()}</div>
              <div className="text-sm text-gray-500">Month 6</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-lg font-semibold text-blue-600">£{Math.round(projections.year1).toLocaleString()}</div>
              <div className="text-sm text-gray-500">Year 1</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-lg font-semibold text-green-600">£{Math.round(projections.year2).toLocaleString()}</div>
              <div className="text-sm text-gray-500">Year 2</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-lg font-semibold text-purple-600">£{Math.round(projections.year3).toLocaleString()}</div>
              <div className="text-sm text-gray-500">Year 3</div>
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-4 text-center">
            Projections based on 15% monthly growth rate. Actual results may vary.
          </p>
        </CardContent>
      </Card>

      {/* Legal & Compliance Status */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            Legal & Compliance Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-3 text-gray-900">✅ Currently Compliant</h3>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Sole Trader Registration (HMRC)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Basic Terms & Privacy Policy
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  UK GDPR Compliance
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Public Liability Insurance
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-3 text-gray-900">🔄 Future Requirements</h3>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-yellow-500" />
                  Limited Company (at £50k+ annual)
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-yellow-500" />
                  FCA License (for insurance sales)
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-yellow-500" />
                  Enhanced Legal Documents
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-yellow-500" />
                  Professional Legal Counsel
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" size="sm">
              View Analytics
            </Button>
            <Button variant="outline" size="sm">
              Trader Management
            </Button>
            <Button variant="outline" size="sm">
              Update Legal Docs
            </Button>
            <Button variant="outline" size="sm">
              Financial Reports
            </Button>
            {stats.readyForSubscriptions && (
              <Button size="sm" className="bg-green-600 hover:bg-green-700">
                Enable Subscriptions
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
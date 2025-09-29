'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Progress } from '../../components/ui/Progress';
import { Separator } from '../../components/ui/Separator';
import { 
  Shield, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Zap,
  Brain,
  BarChart3,
  FileText,
  Users,
  Target,
  TrendingUp,
  Lock,
  Unlock,
  Settings
} from 'lucide-react';
import { 
  getCurrentSubscription, 
  getFeatureAvailability, 
  hasSubscriptionAccess, 
  getUpgradeRecommendation
} from '../../../lib/subscriptions';

interface FeatureTest {
  id: string;
  name: string;
  description: string;
  requiredTier: ('Starter' | 'Pro' | 'Elite')[];
  icon: React.ReactNode;
  category: 'Core' | 'AI' | 'Analytics' | 'Premium';
  testPath?: string;
}

const FEATURE_TESTS: FeatureTest[] = [
  {
    id: 'AI_MATCHING',
    name: 'AI-Powered Matching',
    description: 'Intelligent job-to-trader matching with explainability and cost estimation',
    requiredTier: ['Pro', 'Elite'],
    icon: <Brain className="h-4 w-4" />,
    category: 'AI',
    testPath: '/traders/dashboard'
  },
  {
    id: 'AI_QUOTE_BUILDER',
    name: 'AI Quote Builder',
    description: 'Professional quote generation with templates and AI insights',
    requiredTier: ['Pro', 'Elite'],
    icon: <FileText className="h-4 w-4" />,
    category: 'AI',
    testPath: '/traders/tools/quote-assistant'
  },
  {
    id: 'JOB_DESCRIPTION_AI',
    name: 'Job Description AI',
    description: 'Intelligent job analysis, requirements extraction, and enhancement',
    requiredTier: ['Pro', 'Elite'],
    icon: <Target className="h-4 w-4" />,
    category: 'AI',
    testPath: '/traders/tools/job-analyzer'
  },
  {
    id: 'ANALYTICS_DASHBOARD',
    name: 'Analytics Dashboard',
    description: 'Business intelligence with performance metrics and insights',
    requiredTier: ['Pro', 'Elite'],
    icon: <BarChart3 className="h-4 w-4" />,
    category: 'Analytics',
    testPath: '/traders/dashboard/analytics'
  },
  {
    id: 'ADVANCED_TEMPLATES',
    name: 'Advanced Templates',
    description: 'Premium quote templates and customization options',
    requiredTier: ['Elite'],
    icon: <Settings className="h-4 w-4" />,
    category: 'Premium'
  },
  {
    id: 'PREDICTIVE_ANALYTICS',
    name: 'Predictive Analytics',
    description: 'Market forecasting and demand prediction with AI',
    requiredTier: ['Elite'],
    icon: <TrendingUp className="h-4 w-4" />,
    category: 'Premium'
  },
  {
    id: 'REALTIME_MONITORING',
    name: 'Real-time Monitoring',
    description: 'Live dashboard updates and system health monitoring',
    requiredTier: ['Elite'],
    icon: <Zap className="h-4 w-4" />,
    category: 'Premium'
  },
  {
    id: 'PROFILE_AI',
    name: 'Profile AI Enhancement',
    description: 'AI-powered profile optimization and performance analysis',
    requiredTier: ['Elite'],
    icon: <Users className="h-4 w-4" />,
    category: 'AI'
  },
  {
    id: 'PRIORITY_PLACEMENT',
    name: 'Priority Job Placement',
    description: 'Higher visibility in job matching and search results',
    requiredTier: ['Pro', 'Elite'],
    icon: <Target className="h-4 w-4" />,
    category: 'Core'
  }
];

export default function SubscriptionTestPage() {
  const [subscription, setSubscription] = useState<any>(null);
  const [featureAvailability, setFeatureAvailability] = useState<any>({});
  const [testResults, setTestResults] = useState<{ [key: string]: boolean }>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSubscriptionData() {
      try {
        const sub = await getCurrentSubscription();
        setSubscription(sub);
        
        if (sub) {
          const availability = getFeatureAvailability(sub.tier);
          setFeatureAvailability(availability);
          
          // Run feature access tests
          const results: { [key: string]: boolean } = {};
          FEATURE_TESTS.forEach(feature => {
            results[feature.id] = hasSubscriptionAccess(feature.id as any, sub.tier);
          });
          setTestResults(results);
        }
      } catch (error) {
        console.error('Error loading subscription data:', error);
      } finally {
        setLoading(false);
      }
    }

    loadSubscriptionData();
  }, []);

  const runFeatureTest = async (featureId: string) => {
    // Simulate testing feature access
    const hasAccess = subscription ? hasSubscriptionAccess(featureId as any, subscription.tier) : false;
    setTestResults(prev => ({ ...prev, [featureId]: hasAccess }));
    
    // Show test result
    const feature = FEATURE_TESTS.find(f => f.id === featureId);
    if (feature && hasAccess && feature.testPath) {
      // In a real app, you might navigate to the feature or run actual tests
      console.log(`Testing access to ${feature.name} at ${feature.testPath}`);
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Core': return 'bg-blue-100 text-blue-800';
      case 'AI': return 'bg-purple-100 text-purple-800';
      case 'Analytics': return 'bg-green-100 text-green-800';
      case 'Premium': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (featureId: string) => {
    const hasAccess = testResults[featureId];
    if (hasAccess === undefined) return <AlertTriangle className="h-4 w-4 text-gray-500" />;
    return hasAccess ? 
      <CheckCircle2 className="h-4 w-4 text-green-600" /> : 
      <XCircle className="h-4 w-4 text-red-600" />;
  };

  const getAccessibleFeatures = () => {
    return FEATURE_TESTS.filter(feature => testResults[feature.id] === true);
  };

  const getRestrictedFeatures = () => {
    return FEATURE_TESTS.filter(feature => testResults[feature.id] === false);
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center gap-3 mb-8">
          <Shield className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold">Subscription Validator</h1>
            <p className="text-gray-600">Loading subscription data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-3 mb-8">
        <Shield className="h-8 w-8 text-blue-600" />
        <div>
          <h1 className="text-3xl font-bold">Subscription Validator</h1>
          <p className="text-gray-600">Test and validate subscription feature access control</p>
        </div>
      </div>

      {/* Subscription Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Current Subscription
          </CardTitle>
        </CardHeader>
        <CardContent>
          {subscription ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <div className="text-2xl font-bold text-blue-600">{subscription.tier} Plan</div>
                <div className="text-sm text-gray-600">Status: {subscription.status}</div>
                <div className="text-sm text-gray-600">Trader ID: {subscription.traderId}</div>
              </div>
              <div>
                <div className="text-lg font-semibold">{subscription.leadAllowanceMonthly}</div>
                <div className="text-sm text-gray-600">Monthly Lead Allowance</div>
                {subscription.renewAt && (
                  <div className="text-sm text-gray-600">
                    Renews: {new Date(subscription.renewAt).toLocaleDateString()}
                  </div>
                )}
              </div>
              <div>
                <div className="text-lg font-semibold text-green-600">
                  {Object.values(testResults).filter(Boolean).length}
                </div>
                <div className="text-sm text-gray-600">Features Accessible</div>
                <div className="text-sm text-gray-600">
                  of {FEATURE_TESTS.length} total features
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <XCircle className="h-12 w-12 mx-auto mb-4 text-red-500" />
              <p className="text-gray-600">No subscription found</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Feature Access Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Accessible Features */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-600">
              <CheckCircle2 className="h-5 w-5" />
              Accessible Features ({getAccessibleFeatures().length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {getAccessibleFeatures().map(feature => (
                <div key={feature.id} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="text-green-600">{feature.icon}</div>
                    <div>
                      <div className="font-medium text-sm">{feature.name}</div>
                      <div className="text-xs text-gray-600">{feature.description}</div>
                    </div>
                  </div>
                  <Badge className={getCategoryColor(feature.category)} variant="secondary">
                    {feature.category}
                  </Badge>
                </div>
              ))}
              {getAccessibleFeatures().length === 0 && (
                <div className="text-center py-4 text-gray-500">
                  No features accessible with current plan
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Restricted Features */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <XCircle className="h-5 w-5" />
              Restricted Features ({getRestrictedFeatures().length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {getRestrictedFeatures().map(feature => (
                <div key={feature.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="text-red-600">{feature.icon}</div>
                    <div className="flex-1">
                      <div className="font-medium text-sm">{feature.name}</div>
                      <div className="text-xs text-gray-600">{feature.description}</div>
                      <div className="text-xs text-red-600 mt-1">
                        Requires: {Array.isArray(feature.requiredTier) ? feature.requiredTier.join(' or ') : feature.requiredTier}
                      </div>
                    </div>
                  </div>
                  <Badge className={getCategoryColor(feature.category)} variant="secondary">
                    {feature.category}
                  </Badge>
                </div>
              ))}
              {getRestrictedFeatures().length === 0 && (
                <div className="text-center py-4 text-green-600">
                  All features accessible! 🎉
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Feature Testing */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Feature Access Testing
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {FEATURE_TESTS.map(feature => (
              <Card key={feature.id} className="border">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      {feature.icon}
                      <Badge className={getCategoryColor(feature.category)} variant="secondary">
                        {feature.category}
                      </Badge>
                    </div>
                    {getStatusIcon(feature.id)}
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm">{feature.name}</h4>
                    <p className="text-xs text-gray-600">{feature.description}</p>
                    
                    <div className="text-xs">
                      <span className="font-medium">Required: </span>
                      <span className="text-gray-600">
                        {Array.isArray(feature.requiredTier) ? feature.requiredTier.join(' or ') : feature.requiredTier}
                      </span>
                    </div>

                    {subscription && (
                      <div className="text-xs">
                        <span className="font-medium">Access: </span>
                        <span className={testResults[feature.id] ? 'text-green-600' : 'text-red-600'}>
                          {testResults[feature.id] ? 'Granted' : 'Denied'}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 mt-3">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => runFeatureTest(feature.id)}
                      className="flex-1"
                    >
                      Test Access
                    </Button>
                    
                    {feature.testPath && testResults[feature.id] && (
                      <Button 
                        size="sm" 
                        asChild
                      >
                        <a href={feature.testPath}>
                          Open
                        </a>
                      </Button>
                    )}
                  </div>

                  {/* Upgrade recommendation for restricted features */}
                  {subscription && !testResults[feature.id] && (
                    <div className="mt-3 p-2 bg-blue-50 rounded text-xs">
                      <Lock className="h-3 w-3 inline mr-1" />
                      {(() => {
                        const recommendation = getUpgradeRecommendation(subscription.tier, feature.id as any);
                        return recommendation ? 
                          `Upgrade to ${recommendation} to unlock` : 
                          'Feature not available';
                      })()}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Capability Summary */}
      {subscription && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Subscription Capabilities
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-3">Access Levels</h4>
                <div className="space-y-2">
                  {Object.entries(featureAvailability).map(([feature, hasAccess]) => (
                    <div key={feature} className="flex items-center justify-between text-sm">
                      <span className="capitalize">
                        {feature.replace(/([A-Z])/g, ' $1').trim()}
                      </span>
                      {hasAccess ? (
                        <Unlock className="h-4 w-4 text-green-600" />
                      ) : (
                        <Lock className="h-4 w-4 text-red-600" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold mb-3">Plan Comparison</h4>
                <div className="space-y-2">
                  {(['Starter', 'Pro', 'Elite'] as const).map(tier => (
                    <div key={tier} className="flex items-center justify-between text-sm">
                      <span className={tier === subscription.tier ? 'font-semibold text-blue-600' : ''}>
                        {tier} Plan
                      </span>
                      <div className="text-xs text-gray-600">
                        {FEATURE_TESTS.filter(f => 
                          Array.isArray(f.requiredTier) ? 
                            f.requiredTier.includes(tier) : 
                            f.requiredTier === tier
                        ).length} features
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Test All Features Button */}
      <Card className="text-center">
        <CardContent className="py-8">
          <Button 
            size="large"
            onClick={() => {
              FEATURE_TESTS.forEach(feature => runFeatureTest(feature.id));
            }}
          >
            <Settings className="h-4 w-4 mr-2" />
            Test All Features
          </Button>
          <p className="text-sm text-gray-600 mt-2">
            Validate access control for all subscription features
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
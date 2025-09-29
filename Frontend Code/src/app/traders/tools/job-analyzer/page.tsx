'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/Card';
import { Button } from '@/app/components/ui/Button';
import { Textarea } from '@/app/components/ui/textarea';
import { Badge } from '@/app/components/ui/Badge';
import { Progress } from '@/app/components/ui/Progress';
import { Separator } from '@/app/components/ui/Separator';
import { 
  Brain, 
  AlertTriangle, 
  Clock, 
  PoundSterling, 
  Wrench, 
  Shield, 
  Lightbulb,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Users,
  Target,
  Lock
} from 'lucide-react';
import { AIJobAnalyzer, JobAnalysis } from '@/lib/ai-job-analyzer';
import { hasSubscriptionAccess, getCurrentSubscription } from '@/lib/subscriptions';

export default function JobAnalyzerPage() {
  const [jobDescription, setJobDescription] = useState('Leaking kitchen tap, slow drip from the spout, needs fixing urgently. Kitchen is on ground floor with good access.');
  const [analysis, setAnalysis] = useState<JobAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [subscriptionTier, setSubscriptionTier] = useState<'Starter' | 'Pro' | 'Elite'>('Starter');
  const [hasAccess, setHasAccess] = useState(false);

  // Load user's subscription
  useEffect(() => {
    async function loadSubscription() {
      try {
        const subscription = await getCurrentSubscription();
        const tier = subscription?.tier || 'Starter';
        setSubscriptionTier(tier);
        setHasAccess(hasSubscriptionAccess('JOB_DESCRIPTION_AI', tier));
      } catch (error) {
        console.error('Error loading subscription:', error);
      }
    }
    
    loadSubscription();
  }, []);

  const analyzeJob = async () => {
    if (!jobDescription.trim()) {
      alert('Please provide a job description to analyze.');
      return;
    }

    if (!hasAccess) {
      alert('Job Description AI requires a Pro or Elite subscription. Please upgrade to access this feature.');
      return;
    }

    setLoading(true);
    setAnalysis(null);
    
    try {
      // Progressive analysis with real-time feedback
      const fullAnalysis = await AIJobAnalyzer.analyzeJobProgressively(
        jobDescription,
        (partialAnalysis) => {
          // Update UI progressively as analysis completes
          if (partialAnalysis.tradeTypes) {
            setAnalysis(prev => ({ ...prev, tradeTypes: partialAnalysis.tradeTypes } as JobAnalysis));
          }
          if (partialAnalysis.complexity) {
            setAnalysis(prev => ({ ...prev, complexity: partialAnalysis.complexity } as JobAnalysis));
          }
        }
      );
      
      const tierAnalysis = AIJobAnalyzer.getAnalysisForTier(fullAnalysis, subscriptionTier);
      setAnalysis(tierAnalysis as JobAnalysis);
    } catch (error) {
      console.error('Error analyzing job:', error);
      alert('Failed to analyze job description. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getComplexityColor = (level: string) => {
    switch (level) {
      case 'simple': return 'text-green-600';
      case 'moderate': return 'text-yellow-600';
      case 'complex': return 'text-orange-600';
      case 'specialist': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getComplexityProgress = (level: string) => {
    switch (level) {
      case 'simple': return 25;
      case 'moderate': return 50;
      case 'complex': return 75;
      case 'specialist': return 100;
      default: return 0;
    }
  };

  if (!hasAccess) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center gap-3 mb-8">
          <Brain className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold">AI Job Analyzer</h1>
            <p className="text-gray-600">Intelligent job description analysis and enhancement</p>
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
              The AI Job Analyzer is available on Pro and Elite plans.
            </p>
            <div className="space-y-2">
              <h3 className="font-semibold">Features you&apos;ll unlock:</h3>
              <ul className="text-left text-sm text-gray-600 space-y-1">
                <li>• Intelligent job complexity analysis</li>
                <li>• Trade type identification and requirements</li>
                <li>• Time and cost estimation</li>
                <li>• Risk factor assessment</li>
                <li>• Job description enhancement suggestions</li>
                <li>• Keyword optimization for better matching</li>
              </ul>
            </div>
            <Button asChild>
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
          <Brain className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold">AI Job Analyzer</h1>
            <p className="text-gray-600">
              {subscriptionTier === 'Elite' 
                ? 'Complete AI-powered job analysis with advanced insights' 
                : 'Intelligent job description analysis and optimization'
              }
            </p>
          </div>
        </div>
        <Badge variant="outline" className="text-sm">
          {subscriptionTier} Plan
        </Badge>
      </div>

      {/* Job Input */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Job Description
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Describe the job in detail..."
            value={jobDescription}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setJobDescription(e.target.value)}
            rows={4}
            className="min-h-[120px]"
          />
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              {jobDescription.length} characters
              {jobDescription.length < 50 && jobDescription.length > 0 && (
                <span className="text-orange-600 ml-2">• Consider adding more details</span>
              )}
            </div>
            <Button 
              onClick={analyzeJob} 
              disabled={loading || !jobDescription.trim()}
            >
              {loading ? (
                <>Analyzing...</>
              ) : (
                <>
                  <Brain className="h-4 w-4 mr-2" />
                  Analyze Job
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {analysis && (
        <div className="space-y-6">
          {/* Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Complexity */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <TrendingUp className="h-4 w-4 text-blue-500" />
                  Complexity
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                {analysis.complexity ? (
                  <>
                    <div className={`text-2xl font-bold ${getComplexityColor(analysis.complexity.level)}`}>
                      {analysis.complexity.level}
                    </div>
                    <Progress 
                      value={getComplexityProgress(analysis.complexity.level)} 
                      className="mt-2"
                    />
                    <div className="text-xs text-gray-600 mt-1">
                      Score: {analysis.complexity.score}/10
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-gray-500">Available on Pro/Elite</div>
                )}
              </CardContent>
            </Card>

            {/* Trade Types */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Wrench className="h-4 w-4 text-green-500" />
                  Trade Types
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-1">
                  {analysis.tradeTypes?.slice(0, 3).map((trade, index) => (
                    <Badge key={index} variant="secondary" className="text-xs mr-1">
                      {trade}
                    </Badge>
                  ))}
                  {analysis.tradeTypes && analysis.tradeTypes.length > 3 && (
                    <div className="text-xs text-gray-500">
                      +{analysis.tradeTypes.length - 3} more
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Duration */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-orange-500" />
                  Duration
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                {subscriptionTier !== 'Starter' && analysis.estimatedDuration ? (
                  <>
                    <div className="text-lg font-semibold">
                      {analysis.estimatedDuration.min}-{analysis.estimatedDuration.max}h
                    </div>
                    <div className="text-xs text-gray-600">
                      {Math.round(analysis.estimatedDuration.confidence * 100)}% confidence
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-gray-500">Available on Pro/Elite</div>
                )}
              </CardContent>
            </Card>

            {/* Cost */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <PoundSterling className="h-4 w-4 text-purple-500" />
                  Est. Cost
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                {subscriptionTier !== 'Starter' && analysis.estimatedCost ? (
                  <>
                    <div className="text-lg font-semibold">
                      £{analysis.estimatedCost.min}-{analysis.estimatedCost.max}
                    </div>
                    <div className="text-xs text-gray-600">
                      {Math.round(analysis.estimatedCost.confidence * 100)}% confidence
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-gray-500">Available on Pro/Elite</div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Detailed Analysis */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Requirements */}
            {analysis.requirements && analysis.requirements.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    Requirements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analysis.requirements.map((req) => (
                      <div key={req.id} className="flex items-start gap-3">
                        <div className={`p-1 rounded-full ${
                          req.importance === 'essential' ? 'bg-red-100' :
                          req.importance === 'preferred' ? 'bg-yellow-100' : 'bg-gray-100'
                        }`}>
                          {req.importance === 'essential' ? 
                            <XCircle className="h-3 w-3 text-red-600" /> :
                            <CheckCircle2 className="h-3 w-3 text-gray-600" />
                          }
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium">{req.requirement}</div>
                          <div className="text-xs text-gray-600 flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {req.category}
                            </Badge>
                            <span>{req.importance}</span>
                            <span>({Math.round(req.confidence * 100)}% confidence)</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Keywords */}
            {analysis.keywords && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-blue-600" />
                    Keywords
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600">
                      Key terms that help with matching:
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {analysis.keywords.map((keyword, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {keyword}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Pro/Elite Features */}
          {subscriptionTier !== 'Starter' && (
            <>
              {/* Risk Factors */}
              {analysis.riskFactors && analysis.riskFactors.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-orange-600" />
                      Risk Assessment
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analysis.riskFactors.map((risk, index) => (
                        <div key={index} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div className="font-medium text-sm">{risk.description}</div>
                            <div className="flex gap-2">
                              <Badge 
                                variant={risk.likelihood === 'high' ? 'destructive' : risk.likelihood === 'medium' ? 'secondary' : 'outline'}
                                className="text-xs"
                              >
                                {risk.likelihood} likelihood
                              </Badge>
                              <Badge 
                                variant={risk.impact === 'high' ? 'destructive' : risk.impact === 'medium' ? 'secondary' : 'outline'}
                                className="text-xs"
                              >
                                {risk.impact} impact
                              </Badge>
                            </div>
                          </div>
                          <div className="text-xs text-gray-600">
                            <strong>Mitigation:</strong> {risk.mitigation}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Enhancement Suggestions */}
              {analysis.enhancements && analysis.enhancements.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="h-5 w-5 text-yellow-600" />
                      Enhancement Suggestions
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analysis.enhancements.map((enhancement, index) => (
                        <div key={index} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div className="font-medium text-sm">{enhancement.suggestion}</div>
                            <Badge 
                              variant={enhancement.priority === 'high' ? 'destructive' : enhancement.priority === 'medium' ? 'secondary' : 'outline'}
                              className="text-xs"
                            >
                              {enhancement.priority} priority
                            </Badge>
                          </div>
                          {enhancement.example && (
                            <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                              <strong>Example:</strong> {enhancement.example}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}

          {/* Elite Only - Enhanced Description */}
          {subscriptionTier === 'Elite' && analysis.enhancedDescription && analysis.enhancedDescription !== analysis.originalDescription && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-purple-600" />
                  Enhanced Description
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-sm mb-2">AI-Enhanced Version:</h4>
                    <div className="bg-blue-50 p-3 rounded-lg text-sm">
                      {analysis.enhancedDescription}
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="w-full">
                    Use Enhanced Description
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Cost Breakdown - Elite Only */}
          {subscriptionTier === 'Elite' && analysis.estimatedCost && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PoundSterling className="h-5 w-5 text-green-600" />
                  Cost Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Labour</span>
                    <span className="font-medium">£{analysis.estimatedCost.breakdown.labour}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Materials</span>
                    <span className="font-medium">£{analysis.estimatedCost.breakdown.materials}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Equipment</span>
                    <span className="font-medium">£{analysis.estimatedCost.breakdown.equipment}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Other</span>
                    <span className="font-medium">£{analysis.estimatedCost.breakdown.other}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center font-semibold">
                    <span>Total Range</span>
                    <span>£{analysis.estimatedCost.min} - £{analysis.estimatedCost.max}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Upgrade Prompt for Starter/Pro */}
          {subscriptionTier !== 'Elite' && (
            <Card className="border-dashed">
              <CardContent className="text-center py-8">
                <Shield className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="font-semibold mb-2">
                  {subscriptionTier === 'Starter' 
                    ? 'Unlock Full AI Analysis'
                    : 'Upgrade to Elite for Complete Analysis'
                  }
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  {subscriptionTier === 'Starter' 
                    ? 'Get time estimates, cost analysis, risk assessment, and enhancement suggestions.'
                    : 'Access enhanced descriptions, detailed cost breakdowns, and advanced insights.'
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
      )}
    </div>
  );
}
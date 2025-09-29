'use client';

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { buildQuote, analyzeJobComplexity, generateAIInsights, AIQuoteBuilder } from '@/lib/ai-quote-builder';
import { hasSubscriptionAccess } from '@/lib/subscriptions';
import type { QuoteRequest, QuoteItem, JobAnalysis } from '@/lib/types/quote';
import { 
  Calculator, 
  Sparkles, 
  TrendingUp, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  Download, 
  Share2,
  Lightbulb,
  ShieldCheck,
  DollarSign,
  FileText,
  Zap,
  Target
} from 'lucide-react';

export default function QuoteAssistantPage() {
  const [jobDescription, setJobDescription] = useState('');
  const [customerBudget, setCustomerBudget] = useState('');
  const [timeline, setTimeline] = useState('');
  const [location, setLocation] = useState('');
  const [propertyType, setPropertyType] = useState<'house' | 'flat' | 'commercial'>('house');
  const [tradeType, setTradeType] = useState('');
  const [quote, setQuote] = useState<any>(null);
  const [analysis, setAnalysis] = useState<JobAnalysis | null>(null);
  const [insights, setInsights] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [userTier] = useState<'Starter' | 'Pro' | 'Elite'>('Pro'); // Mock user tier
  const [activeTab, setActiveTab] = useState('form');
  const [marketComparison, setMarketComparison] = useState<any>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showResults, setShowResults] = useState(false);

  // Feature access based on subscription
  const hasAIQuoteBuilder = hasSubscriptionAccess('AI_QUOTE_BUILDER', userTier);
  const hasAdvancedTemplates = hasSubscriptionAccess('ADVANCED_TEMPLATES', userTier);
  const hasPredictiveAnalytics = hasSubscriptionAccess('PREDICTIVE_ANALYTICS', userTier);

  // Progress simulation for better UX
  useEffect(() => {
    if (isGenerating) {
      const interval = setInterval(() => {
        setGenerationProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + Math.random() * 15 + 5;
        });
      }, 200);
      return () => clearInterval(interval);
    } else {
      setGenerationProgress(0);
    }
  }, [isGenerating]);

  const generationSteps = [
    'Analyzing job requirements...',
    'Calculating material costs...',
    'Estimating labor requirements...',
    'Applying market rates...',
    'Generating AI insights...',
    'Finalizing quote...'
  ];

  const handleGenerateQuote = useCallback(async () => {
    if (!jobDescription.trim()) return;
    
    setIsGenerating(true);
    setGenerationStep(0);
    setGenerationProgress(0);
    setQuote(null);
    setAnalysis(null);
    setInsights(null);
    setMarketComparison(null);
    setShowResults(true);
    
    try {
      const request: QuoteRequest = {
        jobDescription,
        customerBudget: customerBudget ? parseFloat(customerBudget) : undefined,
        timeline,
        location,
        tradeType: tradeType || 'General',
        urgency: 'Medium',
        requirements: [],
        propertyType
      };
      
      // Step 1: Quick analysis (immediate feedback)
      setGenerationStep(1);
      await new Promise(resolve => setTimeout(resolve, 300));
      const quickAnalysis = analyzeJobComplexity(request);
      setAnalysis(quickAnalysis);
      
      // Step 2: Generate quote (progressive loading)
      setGenerationStep(2);
      await new Promise(resolve => setTimeout(resolve, 500));
      setGenerationStep(3);
      await new Promise(resolve => setTimeout(resolve, 400));
      
      const generatedQuote = await buildQuote(request, { 
        includeInsights: hasPredictiveAnalytics,
        useAdvancedTemplates: hasAdvancedTemplates 
      });
      
      setGenerationStep(4);
      setQuote(generatedQuote);
      
      // Generate AI insights if available
      if (hasPredictiveAnalytics) {
        setGenerationStep(5);
        await new Promise(resolve => setTimeout(resolve, 300));
        const aiInsights = await generateAIInsights(request, generatedQuote);
        setInsights(aiInsights);
        
        // Generate market comparison
        const comparison = AIQuoteBuilder.compareWithMarket(generatedQuote, request.tradeType);
        setMarketComparison(comparison);
      }
      
      setGenerationStep(6);
      await new Promise(resolve => setTimeout(resolve, 200));
      
    } catch (error) {
      console.error('Quote generation error:', error);
    } finally {
      setIsGenerating(false);
      setGenerationProgress(100);
    }
  }, [jobDescription, customerBudget, timeline, location, tradeType, propertyType, hasAdvancedTemplates, hasPredictiveAnalytics]);

  const totalCost = useMemo(() => {
    if (!quote?.items && !quote?.lineItems) return 0;
    const items = quote?.items || quote?.lineItems || [];
    return items.reduce((sum: number, item: QuoteItem) => sum + item.total, 0);
  }, [quote]);

  const handleExportQuote = () => {
    if (!quote) return;
    
    const quoteData = {
      id: quote.id,
      total: totalCost,
      items: quote.items || quote.lineItems,
      generatedAt: new Date().toISOString(),
      jobDescription,
      location
    };
    
    const blob = new Blob([JSON.stringify(quoteData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quote-${quote.id || 'generated'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleShareQuote = () => {
    if (!quote) return;
    
    const shareData = {
      title: 'Professional Trade Quote',
      text: `Quote for: ${jobDescription.substring(0, 100)}...\nTotal: £${totalCost.toFixed(2)}`,
      url: window.location.href
    };
    
    if (navigator.share) {
      navigator.share(shareData);
    } else {
      navigator.clipboard.writeText(`${shareData.text}\n${shareData.url}`);
      // Show success notification here
    }
  };

  if (!hasAIQuoteBuilder) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl mx-auto mb-6 flex items-center justify-center">
              <Calculator className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-slate-900 mb-4">AI Quote Assistant</h1>
            <p className="text-xl text-slate-600">Unlock AI-powered quote generation</p>
          </div>
          
          <Alert className="border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 shadow-lg">
            <Sparkles className="h-5 w-5 text-amber-600" />
            <AlertDescription className="text-amber-800">
              <div className="mb-4">
                <strong>AI Quote Builder requires a Pro or Elite subscription.</strong>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Generate professional quotes in seconds</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>AI-powered cost analysis and optimization</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Market comparison and insights</span>
                </div>
              </div>
              <Button className="mt-4 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700">
                Upgrade Now
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Enhanced Header */}
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl mx-auto mb-6 flex items-center justify-center shadow-lg">
            <Calculator className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent mb-4">
            AI Quote Assistant
          </h1>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto mb-6">
            Generate professional, accurate quotes with AI-powered insights and market analysis
          </p>
          <div className="flex justify-center gap-3 flex-wrap">
            <Badge variant="secondary" className="bg-blue-100 text-blue-800 border-blue-200">
              <Sparkles className="w-3 h-3 mr-1" />
              AI-Powered
            </Badge>
            <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">
              <FileText className="w-3 h-3 mr-1" />
              Professional Templates
            </Badge>
            {hasPredictiveAnalytics && (
              <Badge variant="secondary" className="bg-purple-100 text-purple-800 border-purple-200">
                <TrendingUp className="w-3 h-3 mr-1" />
                Predictive Analytics
              </Badge>
            )}
            {hasAdvancedTemplates && (
              <Badge variant="secondary" className="bg-orange-100 text-orange-800 border-orange-200">
                <Target className="w-3 h-3 mr-1" />
                Advanced Templates
              </Badge>
            )}
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex bg-white rounded-lg shadow-sm border p-1">
            <button
              onClick={() => setShowResults(false)}
              className={`px-6 py-2 rounded-md font-medium transition-all ${
                !showResults
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Quote Builder
            </button>
            <button
              onClick={() => setShowResults(true)}
              disabled={!quote && !isGenerating}
              className={`px-6 py-2 rounded-md font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                showResults
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Quote Results
            </button>
          </div>
        </div>

        {!showResults ? (
          <div className="space-y-8">
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
              {/* Enhanced Input Form */}
              <div className="xl:col-span-2">
                <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
                  <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
                    <CardTitle className="text-2xl flex items-center gap-2">
                      <Zap className="w-6 h-6" />
                      Job Details
                    </CardTitle>
                    <CardDescription className="text-blue-100">
                      Provide comprehensive job information for accurate quote generation
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6 p-8">
                    {/* Job Description */}
                    <div className="relative">
                      <label className="block text-sm font-semibold text-slate-700 mb-3">
                        Job Description *
                        <span className="text-xs text-slate-500 ml-2 font-normal">
                          ({jobDescription.length}/500 characters)
                        </span>
                      </label>
                      <textarea
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value.slice(0, 500))}
                        placeholder="Describe the work in detail... Include room dimensions, current state, materials preferences, and any specific requirements or challenges."
                        className="w-full p-4 border-2 border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none transition-all duration-200 hover:border-slate-300 text-slate-700"
                        rows={5}
                        maxLength={500}
                      />
                      <div className="flex justify-between items-center mt-2">
                        {jobDescription.length > 400 && (
                          <div className="text-xs text-amber-600">
                            {500 - jobDescription.length} characters remaining
                          </div>
                        )}
                        <div className="text-xs text-slate-500">
                          Be specific for better accuracy
                        </div>
                      </div>
                    </div>

                    {/* Trade Type Selection */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-3">
                          Trade Type
                        </label>
                        <select
                          value={tradeType}
                          onChange={(e) => setTradeType(e.target.value)}
                          className="w-full p-4 border-2 border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-700"
                        >
                          <option value="">Auto-detect from description</option>
                          <option value="plumbing">Plumbing</option>
                          <option value="electrical">Electrical</option>
                          <option value="heating">Heating & Gas</option>
                          <option value="carpentry">Carpentry & Joinery</option>
                          <option value="painting">Painting & Decorating</option>
                          <option value="roofing">Roofing</option>
                          <option value="building">Building & Construction</option>
                          <option value="flooring">Flooring</option>
                          <option value="tiling">Tiling</option>
                          <option value="landscaping">Landscaping</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-3">
                          Property Type
                        </label>
                        <select
                          value={propertyType}
                          onChange={(e) => setPropertyType(e.target.value as 'house' | 'flat' | 'commercial')}
                          className="w-full p-4 border-2 border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-700"
                        >
                          <option value="house">House</option>
                          <option value="flat">Flat/Apartment</option>
                          <option value="commercial">Commercial Property</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-3">
                          <DollarSign className="w-4 h-4 inline mr-1" />
                          Customer Budget (£)
                        </label>
                        <input
                          type="number"
                          value={customerBudget}
                          onChange={(e) => setCustomerBudget(e.target.value)}
                          placeholder="Optional budget range"
                          className="w-full p-4 border-2 border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-700"
                        />
                        <div className="text-xs text-slate-500 mt-1">
                          Helps optimize quote for budget constraints
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-3">
                          <Clock className="w-4 h-4 inline mr-1" />
                          Timeline
                        </label>
                        <select
                          value={timeline}
                          onChange={(e) => setTimeline(e.target.value)}
                          className="w-full p-4 border-2 border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-700"
                        >
                          <option value="">Select timeline</option>
                          <option value="ASAP">ASAP (Emergency)</option>
                          <option value="Within 1 week">Within 1 week</option>
                          <option value="Within 2 weeks">Within 2 weeks</option>
                          <option value="Within 1 month">Within 1 month</option>
                          <option value="Flexible">Flexible timing</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-3">
                        Location/Postcode
                      </label>
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g., M1 1AA, Manchester city centre"
                        className="w-full p-4 border-2 border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-700"
                      />
                      <div className="text-xs text-slate-500 mt-1">
                        Affects pricing based on location factors
                      </div>
                    </div>

                    {/* Advanced Options Toggle */}
                    <div className="border-t pt-6">
                      <button
                        type="button"
                        onClick={() => setShowAdvanced(!showAdvanced)}
                        className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
                      >
                        <span>{showAdvanced ? '⯆' : '⯈'}</span>
                        Advanced Options
                      </button>
                      
                      {showAdvanced && (
                        <div className="mt-4 space-y-4 p-4 bg-slate-50 rounded-lg">
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                              Access Restrictions
                            </label>
                            <input
                              type="text"
                              placeholder="e.g., narrow access, no parking, stairs only"
                              className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                              Material Preferences
                            </label>
                            <input
                              type="text"
                              placeholder="e.g., eco-friendly, premium grade, specific brands"
                              className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Generate Button */}
                    <button
                      onClick={handleGenerateQuote}
                      disabled={!jobDescription.trim() || isGenerating}
                      className="w-full bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 text-white py-4 px-8 rounded-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:from-blue-700 hover:via-blue-800 hover:to-indigo-800 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-3"
                    >
                      {isGenerating ? (
                        <>
                          <div className="relative">
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          </div>
                          <span>Generating Quote...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-5 h-5" />
                          Generate AI Quote
                        </>
                      )}
                    </button>
                  </CardContent>
                </Card>
              </div>

              {/* Live Analysis Sidebar */}
              <div className="space-y-6">
                {analysis && (
                  <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                    <CardHeader className="bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-t-lg">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Target className="w-5 h-5" />
                        Quick Analysis
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <div className="text-xs text-slate-600 mb-1">Complexity</div>
                            <Badge variant={analysis.complexity === 'High' ? 'destructive' : analysis.complexity === 'Medium' ? 'default' : 'secondary'}>
                              {analysis.complexity}
                            </Badge>
                          </div>
                          <div>
                            <div className="text-xs text-slate-600 mb-1">Duration</div>
                            <div className="text-sm font-medium text-slate-800">{analysis.estimatedDuration}</div>
                          </div>
                        </div>
                        
                        <div>
                          <div className="text-xs text-slate-600 mb-1">Detected Trade</div>
                          <div className="text-sm font-medium text-slate-800">{analysis.tradeType}</div>
                        </div>
                        
                        {analysis.riskFactors.length > 0 && (
                          <div>
                            <div className="text-xs text-slate-600 mb-2">Risk Factors</div>
                            <div className="space-y-1">
                              {analysis.riskFactors.slice(0, 3).map((risk: string, index: number) => (
                                <div key={index} className="flex items-center gap-2 text-xs">
                                  <AlertTriangle className="w-3 h-3 text-amber-500" />
                                  <span className="text-slate-700">{risk}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Feature Benefits */}
                <Card className="shadow-lg border-0 bg-gradient-to-br from-purple-50 to-indigo-50">
                  <CardHeader>
                    <CardTitle className="text-lg text-purple-900 flex items-center gap-2">
                      <Lightbulb className="w-5 h-5" />
                      AI Features
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Intelligent cost estimation</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Market rate comparison</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Risk factor analysis</span>
                    </div>
                    {hasPredictiveAnalytics && (
                      <>
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle className="w-4 h-4 text-purple-600" />
                          <span>Predictive insights</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle className="w-4 h-4 text-purple-600" />
                          <span>Material alternatives</span>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        ) : (
          /* Quote Results Section */
          <div className="space-y-8">
            {/* Generation Progress */}
            {isGenerating && (
              <Card className="shadow-xl border-0 bg-white/90 backdrop-blur-sm">
                <CardContent className="p-8">
                  <div className="text-center space-y-6">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl mx-auto flex items-center justify-center">
                      <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    </div>
                    
                    <div>
                      <h3 className="text-xl font-semibold text-slate-900 mb-2">
                        {generationSteps[generationStep - 1] || 'Preparing...'}
                      </h3>
                      <div className="w-full max-w-md mx-auto bg-slate-200 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-blue-500 to-indigo-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${generationProgress}%` }}
                        ></div>
                      </div>
                      <div className="text-sm text-slate-600 mt-2">
                        Step {generationStep} of {generationSteps.length}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Quote Results */}
            {quote && !isGenerating && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Quote Display */}
                <div className="lg:col-span-2 space-y-6">
                  <Card className="shadow-xl border-0 bg-white/90 backdrop-blur-sm">
                    <CardHeader className="bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-t-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-2xl flex items-center gap-2">
                            <CheckCircle className="w-6 h-6" />
                            Professional Quote
                          </CardTitle>
                          <div className="text-green-100 mt-1">
                            Quote ID: {quote.id || 'Q' + Date.now().toString(36).toUpperCase()}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-3xl font-bold">
                            £{(quote.total || totalCost).toFixed(2)}
                          </div>
                          {quote.subtotal && quote.contingency && (
                            <div className="text-sm text-green-100">
                              Subtotal: £{quote.subtotal.toFixed(2)} + £{quote.contingency.toFixed(2)} contingency
                            </div>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        {(quote.items || quote.lineItems || []).map((item: QuoteItem, index: number) => (
                          <div key={index} className="flex justify-between items-center py-3 px-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                            <div className="flex-1">
                              <div className="font-medium text-slate-900">{item.description}</div>
                              <div className="text-sm text-slate-600 mt-1">
                                {item.quantity} {item.unit} × £{item.unitPrice.toFixed(2)}
                                {item.isOptional && (
                                  <Badge variant="outline" className="ml-2 text-xs">Optional</Badge>
                                )}
                              </div>
                              <div className="text-xs text-slate-500 capitalize">
                                {item.category}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-semibold text-slate-900">
                                £{item.total.toFixed(2)}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      {quote.summary && (
                        <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
                          <div className="text-sm font-medium text-blue-900 mb-1">Summary</div>
                          <div className="text-sm text-blue-800">{quote.summary}</div>
                        </div>
                      )}

                      {/* Quote Actions */}
                      <div className="flex gap-3 mt-6 pt-6 border-t">
                        <Button onClick={handleExportQuote} variant="outline" className="flex items-center gap-2">
                          <Download className="w-4 h-4" />
                          Export
                        </Button>
                        <Button onClick={handleShareQuote} variant="outline" className="flex items-center gap-2">
                          <Share2 className="w-4 h-4" />
                          Share
                        </Button>
                        <Button 
                          className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                          onClick={() => {
                            console.log('Accept quote clicked');
                          }}
                        >
                          <CheckCircle className="w-4 h-4" />
                          Accept Quote
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* AI Insights */}
                  {insights && hasPredictiveAnalytics && (
                    <Card className="shadow-lg border-purple-200 bg-gradient-to-br from-purple-50 to-indigo-50">
                      <CardHeader>
                        <CardTitle className="text-lg text-purple-900 flex items-center gap-2">
                          <Sparkles className="w-5 h-5" />
                          AI Insights
                          <Badge variant="secondary" className="bg-purple-100 text-purple-800">Elite</Badge>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {insights.recommendations?.map((rec: string, index: number) => (
                          <Alert key={index} className="border-purple-200 bg-purple-50/50">
                            <Lightbulb className="h-4 w-4 text-purple-600" />
                            <AlertDescription className="text-purple-800 text-sm">
                              {rec}
                            </AlertDescription>
                          </Alert>
                        ))}
                        
                        {insights.materialAlternatives && insights.materialAlternatives.length > 0 && (
                          <div>
                            <div className="text-sm font-medium text-purple-900 mb-3">Material Alternatives</div>
                            <div className="space-y-2">
                              {insights.materialAlternatives.slice(0, 3).map((alt: any, index: number) => (
                                <div key={index} className="p-3 bg-white/60 rounded-lg border border-purple-200">
                                  <div className="font-medium text-sm text-purple-900">{alt.material}</div>
                                  <div className={`text-xs mt-1 ${alt.savings > 0 ? 'text-green-700' : 'text-orange-700'}`}>
                                    {alt.savings > 0 ? `Save £${alt.savings.toFixed(2)}` : `Premium option +£${Math.abs(alt.savings).toFixed(2)}`}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}
                </div>

                {/* Sidebar Analysis */}
                <div className="space-y-6">
                  {analysis && (
                    <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                      <CardHeader className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-t-lg">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Target className="w-5 h-5" />
                          Job Analysis
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-6">
                        <div className="grid grid-cols-2 gap-4 mb-4">
                          <div>
                            <div className="text-xs text-slate-600 mb-1">Complexity</div>
                            <Badge variant={analysis.complexity === 'High' ? 'destructive' : analysis.complexity === 'Medium' ? 'default' : 'secondary'} className="w-full justify-center">
                              {analysis.complexity}
                            </Badge>
                          </div>
                          <div>
                            <div className="text-xs text-slate-600 mb-1">Duration</div>
                            <div className="text-sm font-medium text-center p-1 bg-slate-100 rounded">{analysis.estimatedDuration}</div>
                          </div>
                        </div>
                        
                        <div className="space-y-3">
                          <div>
                            <div className="text-xs text-slate-600 mb-1">Trade Type</div>
                            <div className="text-sm font-medium text-slate-800">{analysis.tradeType}</div>
                          </div>
                          
                          {analysis.riskFactors.length > 0 && (
                            <div>
                              <div className="text-xs text-slate-600 mb-2">Risk Factors</div>
                              <div className="space-y-1">
                                {analysis.riskFactors.map((risk: string, index: number) => (
                                  <div key={index} className="flex items-start gap-2 text-xs">
                                    <AlertTriangle className="w-3 h-3 text-amber-500 mt-0.5 flex-shrink-0" />
                                    <span className="text-slate-700">{risk}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
import { describe, it, expect } from '@jest/globals';
import { AIQuoteBuilder } from '../../src/lib/ai-quote-builder';
import { AIJobAnalyzer } from '../../src/lib/ai-job-analyzer';
import { AIAnalyticsEngine } from '../../src/lib/ai-analytics-engine';
import { hasSubscriptionAccess, getFeatureAvailability, capabilitiesFor } from '../../src/lib/subscriptions';

describe('AI Features Integration Tests', () => {
  
  describe('AI Quote Builder', () => {
    it('should generate quotes for different subscription tiers', () => {
      const jobConfig = {
        jobDescription: 'Replace kitchen tap, fix leak',
        tradeType: 'plumbing',
        propertyType: 'house' as const,
        urgency: 'Medium' as const,
        accessRestrictions: '',
        preferredMaterials: ''
      };

      const quote = AIQuoteBuilder.generateQuote(jobConfig);
      
      expect(quote).toBeDefined();
      expect(quote.id).toBeDefined();
      expect(quote.lineItems).toBeDefined();
      expect(quote.lineItems.length).toBeGreaterThan(0);
      expect(quote.total).toBeGreaterThan(0);
      expect(quote.aiInsights).toBeDefined();
      expect(quote.aiInsights.timelineEstimate).toBeDefined();
    });

    it('should provide different template access based on subscription tier', () => {
      const starterTemplates = AIQuoteBuilder.getTemplatesForTier('Starter');
      const proTemplates = AIQuoteBuilder.getTemplatesForTier('Pro');
      const eliteTemplates = AIQuoteBuilder.getTemplatesForTier('Elite');

      expect(starterTemplates.length).toBe(2);
      expect(proTemplates.length).toBeGreaterThan(starterTemplates.length);
      expect(eliteTemplates.length).toBeGreaterThan(proTemplates.length);
    });

    it('should generate appropriate quotes for different trade types', () => {
      const trades = ['plumbing', 'electrical', 'carpentry', 'painting'];
      
      trades.forEach(trade => {
        const template = AIQuoteBuilder.getTemplate(trade);
        if (template) {
          expect(template.trade).toBe(trade);
          expect(template.defaultItems.length).toBeGreaterThan(0);
        }
      });
    });
  });

  describe('AI Job Analyzer', () => {
    it('should analyze job descriptions correctly', () => {
      const jobDescription = 'Urgent plumbing repair needed in old Victorian house. Leaking pipe in basement, difficult access, need Gas Safe engineer.';
      
      const analysis = AIJobAnalyzer.analyzeJobDescription(jobDescription);
      
      expect(analysis).toBeDefined();
      expect(analysis.tradeTypes).toContain('plumbing');
      expect(analysis.complexity.level).toBeDefined();
      expect(analysis.requirements.length).toBeGreaterThan(0);
      expect(analysis.estimatedDuration).toBeDefined();
      expect(analysis.estimatedCost).toBeDefined();
    });

    it('should provide different analysis depth based on subscription tier', () => {
      const jobDescription = 'Install new bathroom suite including plumbing and electrical work';
      const fullAnalysis = AIJobAnalyzer.analyzeJobDescription(jobDescription);
      
      const starterAnalysis = AIJobAnalyzer.getAnalysisForTier(fullAnalysis, 'Starter');
      const proAnalysis = AIJobAnalyzer.getAnalysisForTier(fullAnalysis, 'Pro');
      const eliteAnalysis = AIJobAnalyzer.getAnalysisForTier(fullAnalysis, 'Elite');

      expect(Object.keys(starterAnalysis).length).toBeLessThan(Object.keys(proAnalysis).length);
      expect(Object.keys(proAnalysis).length).toBeLessThanOrEqual(Object.keys(eliteAnalysis).length);
    });

    it('should identify trade types accurately', () => {
      const testCases = [
        { description: 'Fix leaking tap', expectedTrades: ['plumbing'] },
        { description: 'Install light switch and socket', expectedTrades: ['electrical'] },
        { description: 'Paint bedroom walls and ceiling', expectedTrades: ['painting'] },
        { description: 'Build custom wardrobe', expectedTrades: ['carpentry'] }
      ];

      testCases.forEach(({ description, expectedTrades }) => {
        const analysis = AIJobAnalyzer.analyzeJobDescription(description);
        expectedTrades.forEach(trade => {
          expect(analysis.tradeTypes).toContain(trade);
        });
      });
    });
  });

  describe('AI Analytics Engine', () => {
    it('should generate analytics for different subscription tiers', () => {
      const starterAnalytics = AIAnalyticsEngine.generateAnalytics('Starter');
      const proAnalytics = AIAnalyticsEngine.generateAnalytics('Pro');
      const eliteAnalytics = AIAnalyticsEngine.generateAnalytics('Elite');

      expect(starterAnalytics.metrics.length).toBeLessThan(proAnalytics.metrics.length);
      expect(starterAnalytics.matchingAnalytics).toBeUndefined();
      expect(proAnalytics.matchingAnalytics).toBeDefined();
      expect(eliteAnalytics.predictiveAnalytics).toBeDefined();
    });

    it('should generate meaningful business insights', () => {
      const analytics = AIAnalyticsEngine.generateAnalytics('Elite');
      
      expect(analytics.businessInsights).toBeDefined();
      expect(analytics.businessInsights!.keyTrends.length).toBeGreaterThan(0);
      expect(analytics.businessInsights!.opportunities.length).toBeGreaterThan(0);
      expect(analytics.businessInsights!.risks.length).toBeGreaterThan(0);
    });

    it('should provide accurate AI insights', () => {
      const mockJobAnalytics = {
        totalJobs: 100,
        completedJobs: 95,
        activeJobs: 5,
        completionRate: 95,
        averageJobValue: 300,
        totalRevenue: 30000,
        jobsByTrade: { plumbing: 50, electrical: 30, carpentry: 20 },
        jobsByComplexity: { simple: 60, moderate: 30, complex: 10 },
        monthlyTrends: []
      };

      const insights = AIAnalyticsEngine.generateAIInsights(mockJobAnalytics);
      expect(insights.length).toBeGreaterThan(0);
    });
  });

  describe('Subscription Access Control', () => {
    it('should correctly validate feature access for different tiers', () => {
      expect(hasSubscriptionAccess('AI_MATCHING', 'Starter')).toBe(false);
      expect(hasSubscriptionAccess('AI_MATCHING', 'Pro')).toBe(true);
      expect(hasSubscriptionAccess('AI_MATCHING', 'Elite')).toBe(true);

      expect(hasSubscriptionAccess('PREDICTIVE_ANALYTICS', 'Pro')).toBe(false);
      expect(hasSubscriptionAccess('PREDICTIVE_ANALYTICS', 'Elite')).toBe(true);
    });

    it('should provide correct feature availability for each tier', () => {
      const starterFeatures = getFeatureAvailability('Starter');
      const proFeatures = getFeatureAvailability('Pro');
      const eliteFeatures = getFeatureAvailability('Elite');

      expect(starterFeatures.aiMatching).toBe(false);
      expect(proFeatures.aiMatching).toBe(true);
      expect(eliteFeatures.aiMatching).toBe(true);

      expect(starterFeatures.predictiveAnalytics).toBe(false);
      expect(proFeatures.predictiveAnalytics).toBe(false);
      expect(eliteFeatures.predictiveAnalytics).toBe(true);
    });

    it('should define correct capabilities for each subscription tier', () => {
      const starterCaps = capabilitiesFor('Starter');
      const proCaps = capabilitiesFor('Pro');
      const eliteCaps = capabilitiesFor('Elite');

      expect(starterCaps.maxLeadsPerMonth).toBe(5);
      expect(proCaps.maxLeadsPerMonth).toBe(30);
      expect(eliteCaps.unlimitedLeads).toBe(true);

      expect(starterCaps.quoteBuilderAI).toBe(false);
      expect(proCaps.quoteBuilderAI).toBe(true);
      expect(eliteCaps.quoteBuilderAI).toBe(true);
    });
  });

  describe('End-to-End AI Feature Integration', () => {
    it('should provide complete AI-powered workflow for Elite users', () => {
      // 1. Job description analysis
      const jobDescription = 'Emergency plumbing repair in commercial property - burst pipe in basement';
      const jobAnalysis = AIJobAnalyzer.analyzeJobDescription(jobDescription);
      
      // 2. Quote generation using analysis results
      const quoteConfig = {
        jobDescription: jobAnalysis.enhancedDescription || jobDescription,
        tradeType: jobAnalysis.tradeTypes[0] || 'plumbing',
        propertyType: 'commercial' as const,
        urgency: 'Emergency' as const,
        accessRestrictions: 'basement access',
        preferredMaterials: ''
      };
      
      const quote = AIQuoteBuilder.generateQuote(quoteConfig);
      
      // 3. Analytics integration
      const analytics = AIAnalyticsEngine.generateAnalytics('Elite');
      
      expect(jobAnalysis.tradeTypes).toContain('plumbing');
      expect(jobAnalysis.complexity.level).toBeDefined();
      expect(quote.total).toBeGreaterThan(0);
      expect(quote.aiInsights.riskFactors.length).toBeGreaterThan(0);
      expect(analytics.predictiveAnalytics).toBeDefined();
    });

    it('should handle multi-trade jobs correctly', () => {
      const jobDescription = 'Bathroom renovation including plumbing, electrical, and tiling work';
      const analysis = AIJobAnalyzer.analyzeJobDescription(jobDescription);
      
      expect(analysis.tradeTypes.length).toBeGreaterThan(1);
      expect(analysis.complexity.level).toMatch(/moderate|complex|specialist/);
      expect(analysis.requirements.some(req => req.category === 'certification')).toBe(true);
    });
  });
});
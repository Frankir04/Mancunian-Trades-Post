// Solo Founder Feature Management System
// Toggle features on/off as your business grows

export interface FeatureConfig {
  // Phase 1: Solo Launch Features (Always On)
  BASIC_MARKETPLACE: boolean;
  JOB_POSTING: boolean;
  TRADER_PROFILES: boolean;
  SIMPLE_MESSAGING: boolean;
  BASIC_REVIEWS: boolean;
  STRIPE_PAYMENTS: boolean;
  
  // Phase 2: Growth Features (Enable when ready)
  SUBSCRIPTION_TIERS: boolean;        // Enable at 50+ active traders
  AI_QUOTE_BUILDER: boolean;          // Enable at 100+ traders
  ADVANCED_ANALYTICS: boolean;        // Enable when profitable
  ENHANCED_MATCHING: boolean;         // Enable at 200+ traders
  
  // Phase 3: Scale Features (Future growth)
  INSURANCE_MARKETPLACE: boolean;     // Need FCA authorization
  WHITE_LABEL_PLATFORM: boolean;     // Multi-city expansion
  ENTERPRISE_PORTAL: boolean;         // Large commercial clients
  ADVANCED_AI_SUITE: boolean;        // Full AI capabilities
  
  // Legal & Compliance Levels
  BASIC_LEGAL_DOCS: boolean;         // Phase 1: Essential compliance
  ENHANCED_LEGAL_DOCS: boolean;      // Phase 2: Comprehensive
  ENTERPRISE_LEGAL: boolean;         // Phase 3: Full enterprise
}

// Current Configuration - Adjust as you grow
export const FEATURE_FLAGS: FeatureConfig = {
  // ✅ Phase 1: Active from launch (Solo-friendly)
  BASIC_MARKETPLACE: true,
  JOB_POSTING: true,
  TRADER_PROFILES: true,
  SIMPLE_MESSAGING: true,
  BASIC_REVIEWS: true,
  STRIPE_PAYMENTS: true,
  
  // 🚧 Phase 2: Enable these when you hit growth milestones
  SUBSCRIPTION_TIERS: false,          // 👉 Enable when 50+ active traders
  AI_QUOTE_BUILDER: false,            // 👉 Enable when 100+ traders
  ADVANCED_ANALYTICS: false,          // 👉 Enable when £5k+ monthly revenue
  ENHANCED_MATCHING: false,           // 👉 Enable when 200+ traders
  
  // 🔮 Phase 3: Future scale features
  INSURANCE_MARKETPLACE: false,       // 👉 Enable when £15k+ monthly + FCA license
  WHITE_LABEL_PLATFORM: false,       // 👉 Enable for expansion to other cities
  ENTERPRISE_PORTAL: false,           // 👉 Enable when you have staff
  ADVANCED_AI_SUITE: false,          // 👉 Enable at full scale
  
  // 📋 Legal compliance level
  BASIC_LEGAL_DOCS: true,            // ✅ Solo trader compliant
  ENHANCED_LEGAL_DOCS: false,        // 👉 Enable when Limited Company
  ENTERPRISE_LEGAL: false            // 👉 Enable with legal team
};

// Business Milestone Triggers - When to enable features
export const MILESTONE_TRIGGERS = {
  // Trader count milestones
  ENABLE_SUBSCRIPTIONS_AT: 50,        // traders
  ENABLE_AI_TOOLS_AT: 100,           // traders  
  ENABLE_ADVANCED_MATCHING_AT: 200,  // traders
  
  // Revenue milestones (monthly)
  ENABLE_ANALYTICS_AT: 5000,         // £5k/month
  ENABLE_INSURANCE_AT: 15000,        // £15k/month
  CONSIDER_HIRING_AT: 25000,         // £25k/month
  
  // Legal upgrade triggers
  UPGRADE_TO_LIMITED_AT: 50000,      // £50k annual revenue
  GET_FCA_LICENSE_AT: 100000,        // £100k annual revenue
};

// Helper functions for feature checking
export function isFeatureEnabled(feature: keyof FeatureConfig): boolean {
  return FEATURE_FLAGS[feature];
}

export function shouldEnableFeature(
  feature: keyof FeatureConfig, 
  stats: { traderCount: number; monthlyRevenue: number }
): boolean {
  switch (feature) {
    case 'SUBSCRIPTION_TIERS':
      return stats.traderCount >= MILESTONE_TRIGGERS.ENABLE_SUBSCRIPTIONS_AT;
    
    case 'AI_QUOTE_BUILDER':
      return stats.traderCount >= MILESTONE_TRIGGERS.ENABLE_AI_TOOLS_AT;
    
    case 'ADVANCED_ANALYTICS':
      return stats.monthlyRevenue >= MILESTONE_TRIGGERS.ENABLE_ANALYTICS_AT;
    
    case 'ENHANCED_MATCHING':
      return stats.traderCount >= MILESTONE_TRIGGERS.ENABLE_ADVANCED_MATCHING_AT;
    
    case 'INSURANCE_MARKETPLACE':
      return stats.monthlyRevenue >= MILESTONE_TRIGGERS.ENABLE_INSURANCE_AT;
    
    default:
      return FEATURE_FLAGS[feature];
  }
}

// Business Dashboard - Track your progress
export interface BusinessStats {
  activeTraders: number;
  monthlyJobVolume: number;          // £ value
  monthlyRevenue: number;            // Your earnings
  totalJobs: number;
  averageJobValue: number;
  
  // Milestone progress
  readyForSubscriptions: boolean;
  readyForAI: boolean;
  readyForInsurance: boolean;
  readyForHiring: boolean;
}

export function calculateBusinessStats(
  traders: number,
  jobVolume: number,
  commissionRate: number = 0.08
): BusinessStats {
  const monthlyRevenue = jobVolume * commissionRate;
  
  return {
    activeTraders: traders,
    monthlyJobVolume: jobVolume,
    monthlyRevenue,
    totalJobs: Math.floor(jobVolume / 300), // Assume £300 average job
    averageJobValue: 300,
    
    // Milestone checks
    readyForSubscriptions: traders >= MILESTONE_TRIGGERS.ENABLE_SUBSCRIPTIONS_AT,
    readyForAI: traders >= MILESTONE_TRIGGERS.ENABLE_AI_TOOLS_AT,
    readyForInsurance: monthlyRevenue >= MILESTONE_TRIGGERS.ENABLE_INSURANCE_AT,
    readyForHiring: monthlyRevenue >= MILESTONE_TRIGGERS.CONSIDER_HIRING_AT
  };
}

// Revenue projections based on current stats
export function projectRevenue(currentStats: BusinessStats): {
  month6: number;
  year1: number;
  year2: number;
  year3: number;
} {
  const currentMonthly = currentStats.monthlyRevenue;
  const growthRate = 1.15; // 15% monthly growth (conservative)
  
  return {
    month6: currentMonthly * Math.pow(growthRate, 6),
    year1: currentMonthly * Math.pow(growthRate, 12),
    year2: currentMonthly * Math.pow(growthRate, 24),
    year3: currentMonthly * Math.pow(growthRate, 36)
  };
}

// Phase recommendations based on current state
export function getPhaseRecommendations(stats: BusinessStats): {
  currentPhase: 1 | 2 | 3;
  nextMilestone: string;
  recommendedActions: string[];
  estimatedTimeToNext: string;
} {
  if (stats.monthlyRevenue < 5000) {
    return {
      currentPhase: 1,
      nextMilestone: `Reach £5,000 monthly revenue (currently £${stats.monthlyRevenue})`,
      recommendedActions: [
        'Focus on trader quality over quantity',
        'Optimize conversion rates',
        'Build strong customer reviews',
        'Improve job matching accuracy'
      ],
      estimatedTimeToNext: '3-6 months with good execution'
    };
  }
  
  if (stats.monthlyRevenue < 25000) {
    return {
      currentPhase: 2,
      nextMilestone: `Reach £25,000 monthly revenue for hiring (currently £${stats.monthlyRevenue})`,
      recommendedActions: [
        'Enable subscription tiers',
        'Add AI quote builder',
        'Expand trader base to 500+',
        'Consider insurance marketplace'
      ],
      estimatedTimeToNext: '6-12 months'
    };
  }
  
  return {
    currentPhase: 3,
    nextMilestone: 'Scale to multiple cities or £1M+ annual revenue',
    recommendedActions: [
      'Hire customer support staff',
      'Get FCA license for insurance',
      'Develop white-label solution',
      'Expand to Liverpool/Leeds markets'
    ],
    estimatedTimeToNext: '12-24 months'
  };
}

// Example usage in your components
export function useBusinessGrowth() {
  // This would connect to your real data
  const mockStats = calculateBusinessStats(25, 8000); // 25 traders, £8k monthly volume
  
  return {
    stats: mockStats,
    recommendations: getPhaseRecommendations(mockStats),
    projections: projectRevenue(mockStats),
    featureReadiness: {
      subscriptions: shouldEnableFeature('SUBSCRIPTION_TIERS', { traderCount: mockStats.activeTraders, monthlyRevenue: mockStats.monthlyRevenue }),
      ai: shouldEnableFeature('AI_QUOTE_BUILDER', { traderCount: mockStats.activeTraders, monthlyRevenue: mockStats.monthlyRevenue }),
      analytics: shouldEnableFeature('ADVANCED_ANALYTICS', { traderCount: mockStats.activeTraders, monthlyRevenue: mockStats.monthlyRevenue }),
      insurance: shouldEnableFeature('INSURANCE_MARKETPLACE', { traderCount: mockStats.activeTraders, monthlyRevenue: mockStats.monthlyRevenue })
    }
  };
}
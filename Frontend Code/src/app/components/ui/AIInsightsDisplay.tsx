'use client';

import React from 'react';
import { 
  Brain, 
  TrendingUp, 
  AlertTriangle, 
  Lightbulb, 
  PoundSterling,
  Clock,
  Shield,
  Target,
  CheckCircle2,
  XCircle,
  Info
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './Card';
import { Badge } from './Badge';
import { Progress } from './Progress';

interface AIInsight {
  type: 'risk' | 'opportunity' | 'recommendation' | 'cost' | 'timeline' | 'quality';
  title: string;
  description: string;
  confidence: number;
  impact: 'low' | 'medium' | 'high';
  actionable?: boolean;
}

interface AIInsightsDisplayProps {
  insights: AIInsight[];
  showConfidence?: boolean;
  interactive?: boolean;
  className?: string;
}

const insightConfig = {
  risk: {
    icon: AlertTriangle,
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200'
  },
  opportunity: {
    icon: TrendingUp,
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200'
  },
  recommendation: {
    icon: Lightbulb,
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200'
  },
  cost: {
    icon: PoundSterling,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200'
  },
  timeline: {
    icon: Clock,
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200'
  },
  quality: {
    icon: Shield,
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-50',
    borderColor: 'border-indigo-200'
  }
};

function InsightCard({ insight, showConfidence = true, interactive = false }: { 
  insight: AIInsight; 
  showConfidence?: boolean;
  interactive?: boolean;
}) {
  const config = insightConfig[insight.type];
  const IconComponent = config.icon;

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className={`${config.borderColor} border-l-4 ${interactive ? 'hover:shadow-md transition-shadow cursor-pointer' : ''}`}>
      <CardContent className="p-4">
        <div className="flex items-start space-x-3">
          <div className={`p-2 rounded-full ${config.bgColor}`}>
            <IconComponent className={`w-4 h-4 ${config.color}`} />
          </div>
          
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-sm">{insight.title}</h4>
              <div className="flex items-center space-x-2">
                <Badge className={getImpactColor(insight.impact)} variant="secondary">
                  {insight.impact} impact
                </Badge>
                {insight.actionable && (
                  <Badge variant="outline" className="text-xs">
                    Actionable
                  </Badge>
                )}
              </div>
            </div>
            
            <p className="text-sm text-gray-600">{insight.description}</p>
            
            {showConfidence && (
              <div className="flex items-center space-x-2">
                <span className="text-xs text-gray-500">AI Confidence:</span>
                <Progress value={insight.confidence * 100} className="h-2 flex-1" />
                <span className="text-xs text-gray-600">{Math.round(insight.confidence * 100)}%</span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function AIInsightsDisplay({ 
  insights, 
  showConfidence = true, 
  interactive = false,
  className = '' 
}: AIInsightsDisplayProps) {
  const [selectedType, setSelectedType] = React.useState<string>('all');
  
  const filteredInsights = selectedType === 'all' 
    ? insights 
    : insights.filter(insight => insight.type === selectedType);

  const insightCounts = insights.reduce((acc, insight) => {
    acc[insight.type] = (acc[insight.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Brain className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-semibold">AI Insights</h3>
          <Badge variant="outline" className="text-xs">
            {insights.length} insights generated
          </Badge>
        </div>
        
        {/* Confidence Summary */}
        {showConfidence && insights.length > 0 && (
          <div className="text-sm text-gray-500">
            Avg. Confidence: {Math.round(insights.reduce((sum, i) => sum + i.confidence, 0) / insights.length * 100)}%
          </div>
        )}
      </div>

      {/* Filter Tabs */}
      {insights.length > 3 && (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedType('all')}
            className={`px-3 py-1 text-sm rounded-full border transition-colors ${
              selectedType === 'all' 
                ? 'bg-blue-100 border-blue-300 text-blue-700' 
                : 'border-gray-300 text-gray-600 hover:bg-gray-50'
            }`}
          >
            All ({insights.length})
          </button>
          {Object.entries(insightCounts).map(([type, count]) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-3 py-1 text-sm rounded-full border transition-colors capitalize ${
                selectedType === type 
                  ? 'bg-blue-100 border-blue-300 text-blue-700' 
                  : 'border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {type} ({count})
            </button>
          ))}
        </div>
      )}

      {/* Insights Grid */}
      {filteredInsights.length > 0 ? (
        <div className="space-y-3">
          {filteredInsights.map((insight, index) => (
            <InsightCard 
              key={index}
              insight={insight} 
              showConfidence={showConfidence}
              interactive={interactive}
            />
          ))}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-8 text-gray-500">
            <Brain className="w-8 h-8 mb-2 opacity-50" />
            <p>No insights available for the current selection</p>
          </CardContent>
        </Card>
      )}

      {/* Summary Stats */}
      {insights.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t">
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">
              {insights.filter(i => i.type === 'risk').length}
            </div>
            <div className="text-sm text-gray-600">Risk Factors</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {insights.filter(i => i.type === 'opportunity').length}
            </div>
            <div className="text-sm text-gray-600">Opportunities</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {insights.filter(i => i.actionable).length}
            </div>
            <div className="text-sm text-gray-600">Actionable Items</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {Math.round(insights.filter(i => i.impact === 'high').length / insights.length * 100)}%
            </div>
            <div className="text-sm text-gray-600">High Impact</div>
          </div>
        </div>
      )}
    </div>
  );
}

// Compact version for smaller spaces
export function CompactAIInsights({ insights, maxVisible = 3 }: { 
  insights: AIInsight[]; 
  maxVisible?: number;
}) {
  const [showAll, setShowAll] = React.useState(false);
  const displayInsights = showAll ? insights : insights.slice(0, maxVisible);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-1">
          <Brain className="w-4 h-4 text-blue-600" />
          <span className="text-sm font-medium">AI Insights</span>
        </div>
        {insights.length > maxVisible && (
          <button
            onClick={() => setShowAll(!showAll)}
            className="text-xs text-blue-600 hover:underline"
          >
            {showAll ? 'Show less' : `+${insights.length - maxVisible} more`}
          </button>
        )}
      </div>
      
      <div className="space-y-1">
        {displayInsights.map((insight, index) => {
          const config = insightConfig[insight.type];
          const IconComponent = config.icon;
          
          return (
            <div key={index} className="flex items-center space-x-2 p-2 rounded bg-gray-50 text-sm">
              <IconComponent className={`w-3 h-3 ${config.color}`} />
              <span className="flex-1">{insight.title}</span>
              <Badge variant="outline" className="text-xs">
                {Math.round(insight.confidence * 100)}%
              </Badge>
            </div>
          );
        })}
      </div>
    </div>
  );
}
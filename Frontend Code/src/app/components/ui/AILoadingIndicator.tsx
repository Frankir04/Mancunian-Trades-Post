'use client';

import React from 'react';
import { Brain, Zap, Target, TrendingUp } from 'lucide-react';

interface AILoadingIndicatorProps {
  stage?: 'analyzing' | 'processing' | 'optimizing' | 'finalizing';
  message?: string;
  progress?: number;
  className?: string;
}

const stageConfig = {
  analyzing: {
    icon: Brain,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
    message: 'Analyzing job requirements...',
    steps: ['Reading description', 'Identifying trades', 'Assessing complexity']
  },
  processing: {
    icon: Zap,
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-100',
    message: 'Processing AI insights...',
    steps: ['Matching algorithms', 'Risk analysis', 'Cost estimation']
  },
  optimizing: {
    icon: Target,
    color: 'text-green-600',
    bgColor: 'bg-green-100',
    message: 'Optimizing recommendations...',
    steps: ['Ranking results', 'Quality scoring', 'Best matches']
  },
  finalizing: {
    icon: TrendingUp,
    color: 'text-purple-600',
    bgColor: 'bg-purple-100',
    message: 'Finalizing results...',
    steps: ['Formatting output', 'Adding insights', 'Ready to display']
  }
};

export function AILoadingIndicator({ 
  stage = 'analyzing', 
  message, 
  progress = 0,
  className = '' 
}: AILoadingIndicatorProps) {
  const config = stageConfig[stage];
  const IconComponent = config.icon;
  const displayMessage = message || config.message;

  return (
    <div className={`flex flex-col items-center justify-center p-8 space-y-6 ${className}`}>
      {/* Main Loading Animation */}
      <div className="relative">
        <div className={`w-16 h-16 rounded-full ${config.bgColor} flex items-center justify-center`}>
          <IconComponent 
            className={`w-8 h-8 ${config.color} animate-pulse`}
          />
        </div>
        
        {/* Rotating Border */}
        <div className="absolute inset-0 w-16 h-16 rounded-full border-2 border-transparent border-t-blue-500 animate-spin"></div>
        
        {/* Pulsing Dots */}
        <div className="absolute -top-2 -right-2 w-3 h-3 bg-blue-500 rounded-full animate-ping"></div>
        <div className="absolute -bottom-2 -left-2 w-2 h-2 bg-green-500 rounded-full animate-ping" style={{ animationDelay: '0.5s' }}></div>
      </div>

      {/* Progress Bar */}
      {progress > 0 && (
        <div className="w-full max-w-xs">
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div 
              className="bg-gradient-to-r from-blue-600 to-purple-600 h-2.5 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            ></div>
          </div>
          <div className="text-center text-sm text-gray-600 mt-2">
            {Math.round(progress)}% complete
          </div>
        </div>
      )}

      {/* Status Message */}
      <div className="text-center space-y-2">
        <h3 className="text-lg font-semibold text-gray-900">
          {displayMessage}
        </h3>
        
        {/* Processing Steps */}
        <div className="flex justify-center space-x-4 text-sm text-gray-500">
          {config.steps.map((step, index) => (
            <div key={index} className="flex items-center space-x-1">
              <div className={`w-2 h-2 rounded-full ${
                progress > (index + 1) * (100 / config.steps.length) 
                  ? 'bg-green-500' 
                  : progress > index * (100 / config.steps.length)
                    ? 'bg-blue-500 animate-pulse'
                    : 'bg-gray-300'
              }`}></div>
              <span>{step}</span>
            </div>
          ))}
        </div>
      </div>

      {/* AI Branding */}
      <div className="text-xs text-gray-400 text-center">
        <div className="flex items-center justify-center space-x-1">
          <Brain className="w-3 h-3" />
          <span>Powered by Advanced AI</span>
        </div>
      </div>
    </div>
  );
}

// Smart Loading Component with stage progression
export function SmartAILoader({ 
  isLoading, 
  onStageChange 
}: { 
  isLoading: boolean; 
  onStageChange?: (stage: string, progress: number) => void;
}) {
  const [currentStage, setCurrentStage] = React.useState<keyof typeof stageConfig>('analyzing');
  const [progress, setProgress] = React.useState(0);

  React.useEffect(() => {
    if (!isLoading) {
      setCurrentStage('analyzing');
      setProgress(0);
      return;
    }

    const stages: (keyof typeof stageConfig)[] = ['analyzing', 'processing', 'optimizing', 'finalizing'];
    let stageIndex = 0;
    let progressCount = 0;

    const interval = setInterval(() => {
      progressCount += Math.random() * 15 + 5; // Random progress increment
      
      if (progressCount >= 100) {
        stageIndex++;
        if (stageIndex < stages.length) {
          setCurrentStage(stages[stageIndex]);
          progressCount = 0;
          onStageChange?.(stages[stageIndex], 0);
        } else {
          clearInterval(interval);
          setProgress(100);
          onStageChange?.('finalizing', 100);
        }
      }
      
      setProgress(Math.min(100, progressCount));
      onStageChange?.(stages[stageIndex] || 'finalizing', Math.min(100, progressCount));
    }, 200);

    return () => clearInterval(interval);
  }, [isLoading, onStageChange]);

  if (!isLoading) return null;

  return (
    <AILoadingIndicator 
      stage={currentStage}
      progress={progress}
      className="bg-white rounded-lg shadow-sm border"
    />
  );
}

// Micro-loading indicator for smaller components
export function MicroAILoader({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <Brain className="w-4 h-4 text-blue-600 animate-pulse" />
      <div className="flex space-x-1">
        <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
        <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
        <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
      </div>
      <span className="text-sm text-gray-600">AI processing...</span>
    </div>
  );
}
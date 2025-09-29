'use client';

import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  fullScreen?: boolean;
  message?: string;
  variant?: 'default' | 'pulse' | 'manchester' | 'minimal';
}

const sizeClasses = {
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-8 h-8',
  xl: 'w-12 h-12'
};

export function LoadingSpinner({ 
  size = 'md', 
  fullScreen = false,
  message = 'Loading...',
  variant = 'default'
}: LoadingSpinnerProps) {
  const renderSpinner = () => {
    switch (variant) {
      case 'manchester':
        return (
          <div className="relative">
            <div className={`${sizeClasses[size]} relative`}>
              <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-yellow-500 border-r-yellow-400 animate-spin"></div>
              <div className="absolute inset-1 rounded-full border-2 border-transparent border-b-yellow-600 border-l-yellow-500 animate-spin animation-delay-150" style={{animationDirection: 'reverse'}}></div>
              <div className="absolute inset-2 rounded-full bg-gradient-to-tr from-yellow-400 to-yellow-600 opacity-20 animate-pulse"></div>
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-yellow-600 font-bold text-xs animate-pulse">⚡</span>
            </div>
          </div>
        );
      
      case 'pulse':
        return (
          <div className="relative">
            <div className={`${sizeClasses[size]} relative`}>
              {[...Array(3)].map((_, i) => (
                <div 
                  key={i}
                  className="absolute inset-0 rounded-full border-2 border-yellow-500 animate-ping"
                  style={{ 
                    animationDelay: `${i * 200}ms`,
                    animationDuration: '1.5s'
                  }}
                />
              ))}
              <div className="absolute inset-2 rounded-full bg-yellow-500 animate-pulse"></div>
            </div>
          </div>
        );
      
      case 'minimal':
        return (
          <div className="flex space-x-1">
            {[...Array(3)].map((_, i) => (
              <div 
                key={i}
                className="w-2 h-2 bg-yellow-500 rounded-full animate-bounce"
                style={{ animationDelay: `${i * 150}ms` }}
              />
            ))}
          </div>
        );
      
      default:
        return (
          <Loader2 className={`${sizeClasses[size]} animate-spin text-yellow-500 drop-shadow-lg`} />
        );
    }
  };

  const spinnerContent = (
    <div className="flex flex-col items-center justify-center space-y-4">
      <div className="relative">
        {renderSpinner()}
        {variant === 'manchester' && (
          <div className="absolute -inset-4 bg-gradient-to-r from-yellow-400/10 via-transparent to-yellow-600/10 rounded-full animate-pulse"></div>
        )}
      </div>
      {message && (
        <div className="text-center">
          <p className="text-gray-300 text-sm font-medium animate-fade-in">
            {message}
          </p>
          <div className="mt-2 w-24 h-1 bg-gradient-to-r from-transparent via-yellow-500 to-transparent rounded-full animate-pulse"></div>
        </div>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 transition-opacity duration-300">
        <div className="relative">
          {/* Ambient glow effect */}
          <div className="absolute -inset-8 bg-gradient-to-r from-yellow-400/20 via-yellow-500/30 to-yellow-600/20 rounded-full blur-xl animate-pulse"></div>
          
          {/* Glass card container */}
          <div className="relative bg-black/40 border border-yellow-500/20 rounded-2xl p-8 backdrop-blur-md shadow-2xl">
            {spinnerContent}
          </div>
        </div>
      </div>
    );
  }

  return spinnerContent;
}

// Add custom animations to globals.css if not already present
export const LoadingSpinnerStyles = `
  @keyframes fade-in {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  
  .animate-fade-in {
    animation: fade-in 0.5s ease-out;
  }
  
  .animation-delay-150 {
    animation-delay: 150ms;
  }
`;
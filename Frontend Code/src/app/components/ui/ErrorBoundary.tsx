'use client';

import { Component, ReactNode, ErrorInfo } from 'react';
// Using built-in SVG icons instead of external library

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.props.onError?.(error, errorInfo);
    
    // Track error in analytics if available
    if (typeof window !== 'undefined' && window.plausible) {
      window.plausible('error', {
        props: { 
          component: 'ErrorBoundary',
          error: error.message,
          stack: error.stack?.slice(0, 100) // First 100 chars of stack
        }
      });
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <ErrorFallback 
          error={this.state.error} 
          onRetry={this.handleRetry}
        />
      );
    }

    return this.props.children;
  }
}

interface ErrorFallbackProps {
  error?: Error;
  onRetry?: () => void;
  title?: string;
  message?: string;
  showDetails?: boolean;
}

export function ErrorFallback({ 
  error, 
  onRetry, 
  title = 'Something went wrong',
  message = 'An unexpected error occurred. Please try again.',
  showDetails = process.env.NODE_ENV === 'development'
}: ErrorFallbackProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center border rounded-lg bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800">
      <div className="flex items-center justify-center w-16 h-16 mb-4 bg-red-100 dark:bg-red-900/20 rounded-full">
        <svg className="w-8 h-8 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      </div>
      
      <h3 className="text-lg font-semibold text-red-900 dark:text-red-100 mb-2">
        {title}
      </h3>
      
      <p className="text-red-700 dark:text-red-300 mb-4 max-w-md">
        {message}
      </p>

      {showDetails && error && (
        <details className="mb-4 text-left">
          <summary className="cursor-pointer text-sm text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200">
            Error Details
          </summary>
          <pre className="mt-2 p-3 text-xs bg-red-100 dark:bg-red-900/20 rounded border overflow-auto max-w-md max-h-32">
            {error.message}
            {error.stack && `\n\n${error.stack}`}
          </pre>
        </details>
      )}

      {onRetry && (
        <button 
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-700 dark:text-red-300 bg-red-100 dark:bg-red-900/20 border border-red-300 dark:border-red-700 rounded hover:bg-red-200 dark:hover:bg-red-900/30 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Try Again
        </button>
      )}
    </div>
  );
}

// Hook for handling async errors
export function useErrorHandler() {
  return (error: Error, context?: string) => {
    console.error(`Error${context ? ` in ${context}` : ''}:`, error);
    
    // Track error in analytics if available
    if (typeof window !== 'undefined' && window.plausible) {
      window.plausible('error', {
        props: { 
          context: context || 'unknown',
          error: error.message,
          stack: error.stack?.slice(0, 100)
        }
      });
    }
    
    // Could integrate with error reporting service here
    // e.g., Sentry.captureException(error, { tags: { context } });
  };
}
'use client';

import React from 'react';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import { useLogger } from '../../../lib/logger';

interface AppErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function AppErrorBoundary({ children, fallback }: AppErrorBoundaryProps) {
  const logger = useLogger('AppErrorBoundary');

  const handleError = (error: Error, errorInfo: React.ErrorInfo) => {
    logger.componentError(error, {
      action: 'render',
      metadata: {
        componentStack: errorInfo.componentStack,
        errorBoundary: 'App'
      }
    });
  };

  return (
    <ErrorBoundary onError={handleError} fallback={fallback}>
      {children}
    </ErrorBoundary>
  );
}

interface PageErrorBoundaryProps {
  children: React.ReactNode;
  pageName: string;
  fallback?: React.ReactNode;
}

export function PageErrorBoundary({ children, pageName, fallback }: PageErrorBoundaryProps) {
  const logger = useLogger('PageErrorBoundary');

  const handleError = (error: Error, errorInfo: React.ErrorInfo) => {
    logger.componentError(error, {
      action: 'pageRender',
      metadata: {
        page: pageName,
        componentStack: errorInfo.componentStack,
        errorBoundary: 'Page'
      }
    });
  };

  return (
    <ErrorBoundary 
      onError={handleError} 
      fallback={fallback || (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
          <div className="max-w-md w-full bg-white dark:bg-gray-800 shadow-lg rounded-lg p-8 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Page Error</h1>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Something went wrong loading this page. We&apos;ve been notified and are working to fix it.
            </p>
            <div className="space-y-3">
              <button
                onClick={() => window.location.reload()}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors"
              >
                Refresh Page
              </button>
              <a
                href="/"
                className="block w-full bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-white px-4 py-2 rounded-md transition-colors"
              >
                Go Home
              </a>
            </div>
          </div>
        </div>
      )}
    >
      {children}
    </ErrorBoundary>
  );
}

interface ComponentErrorBoundaryProps {
  children: React.ReactNode;
  componentName: string;
  fallback?: React.ReactNode;
}

export function ComponentErrorBoundary({ children, componentName, fallback }: ComponentErrorBoundaryProps) {
  const logger = useLogger('ComponentErrorBoundary');

  const handleError = (error: Error, errorInfo: React.ErrorInfo) => {
    logger.componentError(error, {
      action: 'componentRender',
      metadata: {
        targetComponent: componentName,
        componentStack: errorInfo.componentStack,
        errorBoundary: 'Component'
      }
    });
  };

  return (
    <ErrorBoundary 
      onError={handleError}
      fallback={fallback || (
        <div className="border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/10 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800 dark:text-red-200">
                Component Error
              </h3>
              <p className="mt-1 text-sm text-red-700 dark:text-red-300">
                The {componentName} component encountered an error and couldn&apos;t render properly.
              </p>
              <button
                onClick={() => window.location.reload()}
                className="mt-2 text-xs bg-red-100 hover:bg-red-200 dark:bg-red-800 dark:hover:bg-red-700 text-red-800 dark:text-red-200 px-2 py-1 rounded transition-colors"
              >
                Refresh Page
              </button>
            </div>
          </div>
        </div>
      )}
    >
      {children}
    </ErrorBoundary>
  );
}

interface AsyncErrorBoundaryProps {
  children: React.ReactNode;
  onError?: (error: Error) => void;
}

export function AsyncErrorBoundary({ children, onError }: AsyncErrorBoundaryProps) {
  const logger = useLogger('AsyncErrorBoundary');
  
  const handleError = (error: Error, errorInfo: React.ErrorInfo) => {
    logger.componentError(error, {
      action: 'asyncOperation',
      metadata: {
        componentStack: errorInfo.componentStack,
        errorBoundary: 'Async'
      }
    });
    
    onError?.(error);
  };

  return (
    <ErrorBoundary onError={handleError}>
      {children}
    </ErrorBoundary>
  );
}

// HOC for wrapping components with error boundaries
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  componentName: string
) {
  const WrappedComponent = (props: P) => {
    return (
      <ComponentErrorBoundary componentName={componentName}>
        <Component {...props} />
      </ComponentErrorBoundary>
    );
  };

  WrappedComponent.displayName = `withErrorBoundary(${componentName})`;
  return WrappedComponent;
}
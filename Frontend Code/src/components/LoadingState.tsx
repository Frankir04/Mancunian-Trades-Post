import { ReactNode } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';

interface LoadingStateProps {
  children: ReactNode;
  isLoading: boolean;
  isError?: boolean;
  error?: Error | null;
  loadingMessage?: string;
  errorMessage?: string;
  retry?: () => void;
  skeleton?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
};

export function LoadingState({
  children,
  isLoading,
  isError = false,
  error = null,
  loadingMessage = 'Loading...',
  errorMessage = 'Something went wrong',
  retry,
  skeleton,
  size = 'md',
}: LoadingStateProps) {
  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center p-4 text-center">
        <AlertCircle className="h-8 w-8 text-red-500 mb-2" />
        <p className="text-gray-600 mb-4">
          {error?.message || errorMessage}
        </p>
        {retry && (
          <button
            onClick={retry}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        )}
      </div>
    );
  }

  if (isLoading) {
    if (skeleton) {
      return <>{skeleton}</>;
    }

    return (
      <div className="flex flex-col items-center justify-center p-4 text-center">
        <Loader2 className={`${sizeClasses[size]} animate-spin text-blue-600 mb-2`} />
        <p className="text-gray-600">{loadingMessage}</p>
      </div>
    );
  }

  return <>{children}</>;
}

// Example usage:
/*
function MyComponent() {
  const { data, isLoading, isError, error, refetch } = useQuery(['data'], fetchData);

  return (
    <LoadingState
      isLoading={isLoading}
      isError={isError}
      error={error}
      retry={refetch}
      skeleton={<SkeletonLoader />}
    >
      <div>
        {data && <DataDisplay data={data} />}
      </div>
    </LoadingState>
  );
}
*/
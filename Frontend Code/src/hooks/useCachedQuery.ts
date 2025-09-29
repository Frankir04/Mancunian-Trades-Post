import { useState, useEffect } from 'react';
import { useQuery, useQueryClient, UseQueryOptions } from '@tanstack/react-query';

interface CacheConfig {
  ttl?: number;        // Time to live (maps to gcTime in v5)
  staleTime?: number;  // Time data is considered fresh
  cacheKey?: string[]; // Optional explicit cache key (falls back to first arg)
  prefetch?: boolean;  // Whether to prefetch on mount
}

export function useCachedQuery<T>(
  key: string[],
  fetchFn: () => Promise<T>,
  options: CacheConfig & Partial<UseQueryOptions<T>> = {}
) {
  const queryClient = useQueryClient();
  const [isStale, setIsStale] = useState(false);

  const {
    ttl = 5 * 60 * 1000, // 5 minutes default
    staleTime = 60 * 1000, // 1 minute default
    prefetch = false,
    cacheKey,
    ...queryOptions
  } = options;

  // Resolve final query key (prefer provided cacheKey, fallback to key param)
  const finalKey = cacheKey && cacheKey.length ? cacheKey : key;

  // Set up the query
  const query = useQuery({
    queryKey: finalKey,
    queryFn: fetchFn,
    staleTime,
    // TanStack Query v5 uses gcTime instead of cacheTime
    gcTime: ttl,
    ...queryOptions,
  });

  // Prefetch data if needed
  useEffect(() => {
    if (prefetch) {
      queryClient.prefetchQuery({
        queryKey: finalKey,
        queryFn: fetchFn,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefetch, queryClient, finalKey.join('|')]);

  // Check for stale data
  useEffect(() => {
    const checkStale = () => {
      const cachedData = queryClient.getQueryData(finalKey);
      if (cachedData) {
        const lastUpdated = queryClient.getQueryState(finalKey)?.dataUpdatedAt;
        setIsStale(lastUpdated ? Date.now() - lastUpdated > staleTime : true);
      }
    };

    checkStale();
    const interval = setInterval(checkStale, staleTime);

    return () => clearInterval(interval);
  }, [queryClient, staleTime, finalKey.join('|')]);

  return {
    ...query,
    isStale,
    refetch: async () => {
      setIsStale(false);
      return query.refetch();
    },
  };
}

// Example usage:
/*
function MyComponent() {
  const { data, isLoading, isStale, refetch } = useCachedQuery(
    ['users'],
    () => fetch('/api/users').then(res => res.json()),
    {
      ttl: 10 * 60 * 1000, // 10 minutes
      staleTime: 2 * 60 * 1000, // 2 minutes
      prefetch: true
    }
  );

  if (isStale) {
    // Show stale data indicator
  }

  return (
    <div>
      {isLoading ? <LoadingSpinner /> : <UserList users={data} />}
    </div>
  );
}
*/
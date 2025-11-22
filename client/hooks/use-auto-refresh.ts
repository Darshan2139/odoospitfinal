import { useState, useEffect, useCallback } from 'react';

interface UseAutoRefreshOptions {
  enabled?: boolean;
  intervalMs?: number;
}

export function useAutoRefresh(
  fetchFunction: () => Promise<void>,
  options: UseAutoRefreshOptions = {}
) {
  const { enabled = true, intervalMs = 30000 } = options;
  const [autoRefresh, setAutoRefresh] = useState(enabled);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await fetchFunction();
      setLastRefresh(new Date());
    } finally {
      setIsRefreshing(false);
    }
  }, [fetchFunction]);

  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      refresh();
    }, intervalMs);

    return () => clearInterval(interval);
  }, [autoRefresh, intervalMs, refresh]);

  return {
    autoRefresh,
    setAutoRefresh,
    lastRefresh,
    refresh,
    isRefreshing,
  };
}

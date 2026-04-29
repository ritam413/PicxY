import { QueryClient } from '@tanstack/react-query';
import { persistQueryClient } from '@tanstack/react-query-persist-client';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';

const ONE_DAY = 1000 * 60 * 60 * 24

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: ONE_DAY,  // serve from cache for 1 day without refetching
      gcTime: ONE_DAY,     // keep in memory for 1 day
    },
  },
});

// Only runs in browser, not during SSR
if (typeof window !== 'undefined') {
  const persister = createSyncStoragePersister({
    storage: window.localStorage,
    key: 'ASSET_QUERY_CACHE',       // the localStorage key
    throttleTime: 1000,             // debounce writes by 1s
  });

  persistQueryClient({
    queryClient,
    persister,
    maxAge: ONE_DAY,                // localStorage copy also expires after 1 day
  });
}
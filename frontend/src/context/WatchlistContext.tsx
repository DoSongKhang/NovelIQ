import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import tikiCatalogData from '@/data/tikiCatalog.json';

interface WatchlistContextValue {
  watchedIds: string[];
  watchedCount: number;
  isWatched: (id: string) => boolean;
  toggleWatch: (id: string) => void;
}

const WatchlistContext = createContext<WatchlistContextValue | null>(null);

// Pre-seed two real hot deals from the catalog so the Watchlist tab showcases the feature right away.
const INITIAL_WATCHED_IDS: string[] = [...tikiCatalogData.products]
  .filter((item) => item.discount_rate >= 30)
  .sort((a, b) => b.quantity_sold - a.quantity_sold)
  .slice(0, 2)
  .map((item) => item.id);

export function WatchlistProvider({ children }: { children: ReactNode }) {
  const [watchedIds, setWatchedIds] = useState<string[]>(INITIAL_WATCHED_IDS);

  const isWatched = useCallback((id: string) => watchedIds.includes(id), [watchedIds]);

  const toggleWatch = useCallback((id: string) => {
    setWatchedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev],
    );
  }, []);

  const value = useMemo<WatchlistContextValue>(
    () => ({
      watchedIds,
      watchedCount: watchedIds.length,
      isWatched,
      toggleWatch,
    }),
    [watchedIds, isWatched, toggleWatch],
  );

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>;
}

export function useWatchlist(): WatchlistContextValue {
  const context = useContext(WatchlistContext);
  if (!context) {
    throw new Error('useWatchlist must be used within a WatchlistProvider');
  }
  return context;
}

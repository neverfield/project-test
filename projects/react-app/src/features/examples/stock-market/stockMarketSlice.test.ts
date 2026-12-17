import { describe, expect, it, vi } from 'vitest';

import { createAppStore } from '../../../core/store/store';
import { retrieveStockData } from './stockMarketService';
import {
  STOCK_MARKET_KEY,
  initialStockMarketState,
  retrieveStock,
  retrieveStockError,
  retrieveStockSuccess,
  stockMarketReducer
} from './stockMarketSlice';

describe('stockMarketSlice', () => {
  it('returns the default initial state', () => {
    const state = stockMarketReducer(undefined, { type: 'unknown' });
    expect(state).toBe(initialStockMarketState);
    expect(state.symbol).toBe('GOOGL');
    expect(state.loading).toBe(false);
  });

  it('transitions loading, success, and error states', () => {
    const loadingState = stockMarketReducer(
      initialStockMarketState,
      retrieveStock({ symbol: 'AAPL' })
    );
    expect(loadingState.symbol).toBe('AAPL');
    expect(loadingState.loading).toBe(true);
    expect(loadingState.stock).toBeUndefined();
    expect(loadingState.error).toBeUndefined();

    const stock = retrieveStockData('AAPL');
    const successState = stockMarketReducer(
      loadingState,
      retrieveStockSuccess({ stock })
    );
    expect(successState.loading).toBe(false);
    expect(successState.stock).toEqual(stock);

    const errorState = stockMarketReducer(
      loadingState,
      retrieveStockError({ error: 'Not found' })
    );
    expect(errorState.loading).toBe(false);
    expect(errorState.stock).toBeUndefined();
    expect(errorState.error).toBe('Not found');
  });

  it('debounces retrieval, cancels superseded requests, and persists/hydrates ANMS-EXAMPLES.STOCKS', async () => {
    vi.useFakeTimers();
    try {
      const store = createAppStore(undefined, { stockMarketDebounceMs: 500 });

      store.dispatch(retrieveStock({ symbol: 'AAPL' }));
      vi.advanceTimersByTime(200);
      store.dispatch(retrieveStock({ symbol: 'NVDA' }));

      expect(store.getState().examples.stocks.loading).toBe(true);
      expect(store.getState().examples.stocks.symbol).toBe('NVDA');

      const raw = window.localStorage.getItem(`ANMS-${STOCK_MARKET_KEY}`);
      expect(JSON.parse(raw ?? '{}')).toEqual({ symbol: 'NVDA' });

      await vi.advanceTimersByTimeAsync(500);
      expect(store.getState().examples.stocks.loading).toBe(false);
      expect(store.getState().examples.stocks.stock?.symbol).toBe('NVDA');
      expect(store.getState().examples.stocks.stock?.exchange).toBe('Nasdaq');

      const hydratedStore = createAppStore();
      expect(hydratedStore.getState().examples.stocks.symbol).toBe('NVDA');
    } finally {
      vi.useRealTimers();
    }
  });
});

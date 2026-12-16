import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createAppStore } from '../../../core/store/store';
import {
  MockStockMarketService,
  type Stock,
  type StockMarketService
} from './stockMarketService';
import {
  selectStockMarket,
  stockMarketInitialState,
  stockMarketReducer,
  stockMarketRetrieve,
  stockMarketRetrieveError,
  stockMarketRetrieveSuccess,
  type StockMarketState
} from './stockMarketSlice';

const SAMPLE_STOCK: Stock = {
  symbol: 'LCLT',
  exchange: 'TestExchange',
  last: '1.00',
  ccy: 'USD',
  change: '+0.05',
  changePositive: true,
  changeNegative: false,
  changePercent: '+5%'
};

describe('stockMarketSlice & middleware', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    window.localStorage.clear();
    vi.useRealTimers();
  });

  it('returns the initial state for unknown actions', () => {
    const state = stockMarketReducer(undefined, { type: 'UNKNOWN' });
    expect(state).toEqual(stockMarketInitialState);
  });

  it('sets loading and symbol while clearing stock and error on retrieve', () => {
    const original: StockMarketState = {
      symbol: 'LCLT',
      loading: false,
      stock: SAMPLE_STOCK
    };
    const next = stockMarketReducer(
      original,
      stockMarketRetrieve({ symbol: 'AEONS' })
    );
    expect(next.loading).toBe(true);
    expect(next.symbol).toBe('AEONS');
    expect(next.stock).toBeUndefined();
    expect(next.error).toBeUndefined();
  });

  it('stores stock and clears loading/error on retrieve success', () => {
    const next = stockMarketReducer(
      { symbol: 'AEONS', loading: true },
      stockMarketRetrieveSuccess({ stock: SAMPLE_STOCK })
    );
    expect(next.loading).toBe(false);
    expect(next.stock).toEqual(SAMPLE_STOCK);
    expect(next.error).toBeUndefined();
  });

  it('stores error and clears loading/stock on retrieve error', () => {
    const next = stockMarketReducer(
      { symbol: 'AEONS', loading: true, stock: SAMPLE_STOCK },
      stockMarketRetrieveError({ error: 'Stock not found' })
    );
    expect(next.loading).toBe(false);
    expect(next.stock).toBeUndefined();
    expect(next.error).toBe('Stock not found');
  });

  it('MockStockMarketService returns Nasdaq quote for valid symbols and rejects empty symbols', async () => {
    const service = new MockStockMarketService();
    const stock = await service.retrieveStock('TSLA');

    expect(stock).toEqual({
      symbol: 'TSLA',
      exchange: 'Nasdaq',
      last: '124',
      ccy: 'USD',
      change: '1',
      changePositive: true,
      changeNegative: false,
      changePercent: '0.81'
    });

    await expect(service.retrieveStock('   ')).rejects.toThrow(
      'Stock not found'
    );
  });

  it('persists ANMS-EXAMPLES.STOCKS, debounces rapid lookups, and cancels superseded requests', async () => {
    vi.useFakeTimers();
    const retrieveStock = vi.fn((symbol: string): Promise<Stock> =>
      Promise.resolve({
        ...SAMPLE_STOCK,
        symbol
      })
    );
    const service: StockMarketService = { retrieveStock };

    const store = createAppStore({
      stockMarketService: service,
      stockMarketDebounceMs: 200
    });

    store.dispatch(stockMarketRetrieve({ symbol: 'T' }));
    store.dispatch(stockMarketRetrieve({ symbol: 'TS' }));
    store.dispatch(stockMarketRetrieve({ symbol: 'TSLA' }));

    expect(window.localStorage.getItem('ANMS-EXAMPLES.STOCKS')).toBe(
      JSON.stringify({ symbol: 'TSLA' })
    );
    expect(selectStockMarket(store.getState()).loading).toBe(true);
    expect(retrieveStock).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(200);

    expect(retrieveStock).toHaveBeenCalledTimes(1);
    expect(retrieveStock).toHaveBeenCalledWith('TSLA', expect.any(AbortSignal));
    expect(selectStockMarket(store.getState()).loading).toBe(false);
    expect(selectStockMarket(store.getState()).stock?.symbol).toBe('TSLA');
  });

  it('dispatches error state when service fails', async () => {
    const service: StockMarketService = {
      retrieveStock: () => Promise.reject(new Error('Upstream failure'))
    };
    const store = createAppStore({
      stockMarketService: service,
      stockMarketDebounceMs: 0
    });

    store.dispatch(stockMarketRetrieve({ symbol: 'FAIL' }));

    await vi.waitFor(() => {
      expect(selectStockMarket(store.getState()).loading).toBe(false);
    });
    expect(selectStockMarket(store.getState()).error).toBe('Upstream failure');
    expect(selectStockMarket(store.getState()).stock).toBeUndefined();
  });

  it('rehydrates persisted ANMS-EXAMPLES.STOCKS symbol on store creation', () => {
    window.localStorage.setItem(
      'ANMS-EXAMPLES.STOCKS',
      JSON.stringify({ symbol: 'NVDA' })
    );

    const store = createAppStore({ stockMarketDebounceMs: 0 });
    expect(selectStockMarket(store.getState())).toEqual({
      symbol: 'NVDA',
      loading: false
    });
  });
});

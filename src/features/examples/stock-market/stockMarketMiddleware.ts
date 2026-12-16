import { createListenerMiddleware } from '@reduxjs/toolkit';
import { LocalStorageService } from '../../../core/local-storage/localStorageService';
import {
  defaultStockMarketService,
  type StockMarketService
} from './stockMarketService';
import {
  STOCK_MARKET_STORAGE_KEY,
  stockMarketRetrieve,
  stockMarketRetrieveError,
  stockMarketRetrieveSuccess
} from './stockMarketSlice';

export const DEFAULT_STOCK_DEBOUNCE_MS = 500;

export interface StockMarketMiddlewareOptions {
  storage?: LocalStorageService;
  service?: StockMarketService;
  debounceMs?: number;
}

export function createStockMarketMiddleware(
  options: StockMarketMiddlewareOptions = {}
) {
  const storage = options.storage ?? new LocalStorageService();
  const service = options.service ?? defaultStockMarketService;
  const debounceMs = options.debounceMs ?? DEFAULT_STOCK_DEBOUNCE_MS;

  const listenerMiddleware = createListenerMiddleware();

  listenerMiddleware.startListening({
    actionCreator: stockMarketRetrieve,
    effect: async (action, listenerApi) => {
      const { symbol } = action.payload;
      storage.setItem(STOCK_MARKET_STORAGE_KEY, { symbol });

      listenerApi.cancelActiveListeners();

      if (debounceMs > 0) {
        await listenerApi.delay(debounceMs);
      }

      try {
        const stock = await service.retrieveStock(symbol, listenerApi.signal);
        if (!listenerApi.signal.aborted) {
          listenerApi.dispatch(stockMarketRetrieveSuccess({ stock }));
        }
      } catch (error) {
        if (listenerApi.signal.aborted) {
          return;
        }
        const message =
          error instanceof Error
            ? error.message
            : typeof error === 'string'
              ? error
              : 'Stock lookup failed';
        listenerApi.dispatch(stockMarketRetrieveError({ error: message }));
      }
    }
  });

  return listenerMiddleware;
}

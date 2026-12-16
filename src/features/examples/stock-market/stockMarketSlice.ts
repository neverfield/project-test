import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Stock } from './stockMarketService';

export interface StockMarketState {
  symbol: string;
  loading: boolean;
  stock?: Stock;
  error?: string;
}

export const STOCK_MARKET_STORAGE_KEY = 'EXAMPLES.STOCKS';

export const stockMarketInitialState: StockMarketState = {
  symbol: 'GOOGL',
  loading: false
};

const stockMarketSlice = createSlice({
  name: 'stockMarket',
  initialState: stockMarketInitialState,
  reducers: {
    stockMarketRetrieve(state, action: PayloadAction<{ symbol: string }>) {
      state.loading = true;
      state.stock = undefined;
      state.error = undefined;
      state.symbol = action.payload.symbol;
    },
    stockMarketRetrieveSuccess(state, action: PayloadAction<{ stock: Stock }>) {
      state.loading = false;
      state.stock = action.payload.stock;
      state.error = undefined;
    },
    stockMarketRetrieveError(state, action: PayloadAction<{ error: string }>) {
      state.loading = false;
      state.stock = undefined;
      state.error = action.payload.error;
    }
  }
});

export const {
  stockMarketRetrieve,
  stockMarketRetrieveSuccess,
  stockMarketRetrieveError
} = stockMarketSlice.actions;

export const stockMarketReducer = stockMarketSlice.reducer;

export interface StockMarketSliceRootState {
  examples: {
    stocks: StockMarketState;
  };
}

export const selectStockMarket = (
  state: StockMarketSliceRootState
): StockMarketState => state.examples.stocks;

import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

import type { Stock } from './stockMarketService';

export const STOCK_MARKET_KEY = 'EXAMPLES.STOCKS';

export interface StockMarketState {
  symbol: string;
  loading: boolean;
  stock?: Stock;
  error?: string;
}

export const initialStockMarketState: StockMarketState = {
  symbol: 'GOOGL',
  loading: false
};

const stockMarketSlice = createSlice({
  name: 'stockMarket',
  initialState: initialStockMarketState,
  reducers: {
    retrieveStock(state, action: PayloadAction<{ symbol: string }>) {
      state.symbol = action.payload.symbol;
      state.loading = true;
      state.stock = undefined;
      state.error = undefined;
    },
    retrieveStockSuccess(state, action: PayloadAction<{ stock: Stock }>) {
      state.loading = false;
      state.stock = action.payload.stock;
      state.error = undefined;
    },
    retrieveStockError(state, action: PayloadAction<{ error: string }>) {
      state.loading = false;
      state.stock = undefined;
      state.error = action.payload.error;
    }
  }
});

export const { retrieveStock, retrieveStockSuccess, retrieveStockError } =
  stockMarketSlice.actions;

export const stockMarketReducer = stockMarketSlice.reducer;

export const selectStockMarket = (state: {
  examples: { stocks: StockMarketState };
}): StockMarketState => state.examples.stocks;

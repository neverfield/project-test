export interface Stock {
  symbol: string;
  exchange: string;
  last: string;
  ccy: string;
  change: string;
  changePositive: boolean;
  changeNegative: boolean;
  changePercent: string;
}

export interface StockMarketService {
  retrieveStock(symbol: string, signal?: AbortSignal): Promise<Stock>;
}

export class MockStockMarketService implements StockMarketService {
  retrieveStock(symbol: string, signal?: AbortSignal): Promise<Stock> {
    if (signal?.aborted) {
      return Promise.reject(new DOMException('Request aborted', 'AbortError'));
    }

    if (symbol.trim().length === 0) {
      return Promise.reject(new Error('Stock not found'));
    }

    return Promise.resolve(this.buildResult(symbol));
  }

  private buildResult(symbol: string): Stock {
    return {
      symbol,
      exchange: 'Nasdaq',
      last: '124',
      ccy: 'USD',
      change: '1',
      changePositive: true,
      changeNegative: false,
      changePercent: '0.81'
    };
  }
}

export const defaultStockMarketService = new MockStockMarketService();

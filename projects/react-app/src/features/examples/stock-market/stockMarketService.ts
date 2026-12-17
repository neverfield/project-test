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

export function retrieveStockData(symbol: string): Stock {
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

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it } from 'vitest';
import { ThemeDirectionProvider } from '../../../core/i18n/ThemeDirectionProvider';
import { createAppStore } from '../../../core/store/store';
import { createTestI18n } from '../../../test/testI18n';
import { examplesInitialState } from '../examplesReducer';
import StockMarketPage from './StockMarketPage';
import type { Stock, StockMarketService } from './stockMarketService';

describe('StockMarketPage', () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  function renderStockMarket(options?: {
    service?: StockMarketService;
    debounceMs?: number;
    initialSymbol?: string;
  }) {
    const store = createAppStore({
      preloadedState: options?.initialSymbol
        ? {
            examples: {
              ...examplesInitialState,
              stocks: { symbol: options.initialSymbol, loading: false }
            }
          }
        : undefined,
      stockMarketService: options?.service,
      stockMarketDebounceMs: options?.debounceMs ?? 0
    });
    const i18n = createTestI18n('en');

    const result = render(
      <I18nextProvider i18n={i18n}>
        <Provider store={store}>
          <ThemeDirectionProvider>
            <StockMarketPage />
          </ThemeDirectionProvider>
        </Provider>
      </I18nextProvider>
    );

    return { store, ...result };
  }

  it('retrieves and displays default stock on mount', async () => {
    renderStockMarket();

    expect(
      screen.getByRole('heading', { level: 1, name: 'Stock market' })
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByTestId('stock-card')).toBeInTheDocument();
    });

    expect(screen.getByTestId('stock-title')).toHaveTextContent('GOOGL124 USD');
    expect(screen.getByTestId('stock-exchange')).toHaveTextContent('Nasdaq');
    expect(screen.getByTestId('stock-change')).toHaveTextContent('1 (0.81%)');
    expect(screen.getByTestId('stock-caret-up')).toBeInTheDocument();
  });

  it('shows loading spinner while stock lookup is in flight', () => {
    const pendingService: StockMarketService = {
      retrieveStock: () => new Promise<Stock>(() => undefined)
    };
    renderStockMarket({ service: pendingService, debounceMs: 0 });

    expect(screen.getByTestId('stock-loading-spinner')).toBeInTheDocument();
    expect(screen.queryByTestId('stock-card')).not.toBeInTheDocument();
  });

  it('displays negative change caret and formatted quote values', async () => {
    const negativeService: StockMarketService = {
      retrieveStock: (symbol) =>
        Promise.resolve({
          symbol,
          exchange: 'TESTAQ',
          last: '123',
          ccy: 'USD',
          change: '100',
          changePercent: '11',
          changeNegative: true,
          changePositive: false
        })
    };

    renderStockMarket({
      service: negativeService,
      initialSymbol: 'TDD',
      debounceMs: 0
    });

    await waitFor(() => {
      expect(screen.getByTestId('stock-card')).toBeInTheDocument();
    });

    expect(screen.getByTestId('stock-title')).toHaveTextContent('TDD123 USD');
    expect(screen.getByTestId('stock-exchange')).toHaveTextContent('TESTAQ');
    expect(screen.getByTestId('stock-change')).toHaveTextContent('100 (11%)');
    expect(screen.getByTestId('stock-caret-down')).toBeInTheDocument();
  });

  it('shows error state when stock retrieval fails', async () => {
    const failingService: StockMarketService = {
      retrieveStock: () => Promise.reject(new Error('Not found'))
    };

    renderStockMarket({
      service: failingService,
      initialSymbol: 'UNKNOWN',
      debounceMs: 0
    });

    await waitFor(() => {
      expect(screen.getByTestId('stock-error-state')).toBeInTheDocument();
    });

    expect(screen.getByTestId('stock-error-state')).toHaveTextContent(
      'Stock UNKNOWN not found'
    );
  });

  it('updates stock lookup and persists ANMS-EXAMPLES.STOCKS when user changes symbol', async () => {
    const user = userEvent.setup();
    renderStockMarket({ debounceMs: 0 });

    await waitFor(() => {
      expect(screen.getByTestId('stock-card')).toBeInTheDocument();
    });

    const input = screen.getByTestId('stock-symbol-input');
    await user.clear(input);
    await user.type(input, 'AAPL');

    await waitFor(() => {
      expect(screen.getByTestId('stock-title')).toHaveTextContent(
        'AAPL124 USD'
      );
    });
    expect(window.localStorage.getItem('ANMS-EXAMPLES.STOCKS')).toBe(
      JSON.stringify({ symbol: 'AAPL' })
    );
  });
});

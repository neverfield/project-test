import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { App } from '../../../App';
import { createAppStore } from '../../../core/store/store';
import { appRoutes } from '../../../shell/routes';
import { retrieveStockError } from './stockMarketSlice';

describe('StockMarketPage', () => {
  it('loads initial GOOGL quote, updates on symbol change, and persists ANMS-EXAMPLES.STOCKS', async () => {
    const user = userEvent.setup();
    const store = createAppStore(undefined, { stockMarketDebounceMs: 0 });
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/examples/stock-market']
    });

    render(<App store={store} router={router} />);

    await waitFor(() => {
      expect(document.title).toBe('Stocks - Angular Ngrx Material Starter');
    });

    expect(
      screen.getByRole('heading', { level: 1, name: 'Stock market' })
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 2, name: 'GOOGL 124 USD' })
      ).toBeInTheDocument();
    });
    expect(screen.getByText('Nasdaq')).toBeInTheDocument();
    expect(screen.getByText('1 (0.81%)')).toBeInTheDocument();

    const symbolInput = screen.getByLabelText('Stock symbol');
    await user.clear(symbolInput);
    await user.type(symbolInput, 'AAPL');

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 2, name: 'AAPL 124 USD' })
      ).toBeInTheDocument();
    });

    const persisted = JSON.parse(
      window.localStorage.getItem('ANMS-EXAMPLES.STOCKS') ?? '{}'
    );
    expect(persisted).toEqual({ symbol: 'AAPL' });
  });

  it('hydrates symbol from ANMS-EXAMPLES.STOCKS and displays error state when retrieval fails', async () => {
    window.localStorage.setItem(
      'ANMS-EXAMPLES.STOCKS',
      JSON.stringify({ symbol: 'NVDA' })
    );
    const store = createAppStore(undefined, { stockMarketDebounceMs: 0 });
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/examples/stock-market']
    });

    render(<App store={store} router={router} />);

    expect(screen.getByLabelText('Stock symbol')).toHaveValue('NVDA');
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 2, name: 'NVDA 124 USD' })
      ).toBeInTheDocument();
    });

    store.dispatch(retrieveStockError({ error: 'Network error' }));
    await waitFor(() => {
      expect(screen.getByText(/not found/i)).toBeInTheDocument();
    });
  });
});

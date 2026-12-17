import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { App } from '../../App';
import { createAppStore } from '../../core/store/store';
import { appRoutes } from '../../shell/routes';

describe('ExamplesLayout', () => {
  it('redirects /examples to /examples/todos and disables Auth tab while signed out', async () => {
    const store = createAppStore({ auth: { isAuthenticated: false } });
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/examples']
    });

    render(<App store={store} router={router} />);

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/examples/todos');
    });

    const authTab = screen.getByRole('tab', { name: 'Auth' });
    expect(authTab).toHaveAttribute('aria-disabled', 'true');
  });

  it('enables Auth tab after sign in and navigates to /examples/authenticated', async () => {
    const user = userEvent.setup();
    const store = createAppStore({ auth: { isAuthenticated: false } });
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/examples/todos']
    });

    render(<App store={store} router={router} />);

    const authTab = screen.getByRole('tab', { name: 'Auth' });
    expect(authTab).toHaveAttribute('aria-disabled', 'true');

    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(authTab).not.toHaveAttribute('aria-disabled', 'true');

    await user.click(authTab);
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/examples/authenticated');
      expect(document.title).toBe('Auth - Angular Ngrx Material Starter');
    });
    expect(
      screen.getByRole('heading', { level: 1, name: 'Authenticated component' })
    ).toBeInTheDocument();
  });
});

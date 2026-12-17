import { render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { App } from '../../../App';
import { createAppStore } from '../../../core/store/store';
import { appRoutes } from '../../../shell/routes';

describe('AuthenticatedPage', () => {
  it('redirects unauthenticated users to /about via AuthGuard', async () => {
    const store = createAppStore({ auth: { isAuthenticated: false } });
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/examples/authenticated']
    });

    render(<App store={store} router={router} />);

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/about');
    });
    expect(
      screen.queryByRole('heading', { name: 'Authenticated component' })
    ).not.toBeInTheDocument();
  });

  it('renders authenticated copy when signed in', async () => {
    const store = createAppStore({ auth: { isAuthenticated: true } });
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/examples/authenticated']
    });

    render(<App store={store} router={router} />);

    await waitFor(() => {
      expect(document.title).toBe('Auth - Angular Ngrx Material Starter');
    });

    expect(
      screen.getByRole('heading', { level: 1, name: 'Authenticated component' })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'This component is only accessible for authenticated users'
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Logging out will cause user to be redirected to home screen/i
      )
    ).toBeInTheDocument();
  });
});

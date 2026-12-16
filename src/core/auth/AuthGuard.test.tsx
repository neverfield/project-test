import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { createAppStore } from '../store/store';
import { AuthGuard } from './AuthGuard';

describe('AuthGuard', () => {
  it('redirects unauthenticated users to /about', () => {
    const store = createAppStore({
      preloadedState: { auth: { isAuthenticated: false } }
    });

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/examples/authenticated']}>
          <Routes>
            <Route path="/about" element={<div>About Public Page</div>} />
            <Route element={<AuthGuard />}>
              <Route
                path="/examples/authenticated"
                element={<div>Secret Authenticated Content</div>}
              />
            </Route>
          </Routes>
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText('About Public Page')).toBeInTheDocument();
    expect(
      screen.queryByText('Secret Authenticated Content')
    ).not.toBeInTheDocument();
  });

  it('renders protected route when user is authenticated', () => {
    const store = createAppStore({
      preloadedState: { auth: { isAuthenticated: true } }
    });

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/examples/authenticated']}>
          <Routes>
            <Route path="/about" element={<div>About Public Page</div>} />
            <Route element={<AuthGuard />}>
              <Route
                path="/examples/authenticated"
                element={<div>Secret Authenticated Content</div>}
              />
            </Route>
          </Routes>
        </MemoryRouter>
      </Provider>
    );

    expect(
      screen.getByText('Secret Authenticated Content')
    ).toBeInTheDocument();
  });
});

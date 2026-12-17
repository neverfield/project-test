import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';

import { AuthGuard } from './AuthGuard';
import {
  authLogin,
  authLogout,
  authReducer,
  initialAuthState,
  selectAuth,
  selectIsAuthenticated
} from './authSlice';
import { createAppStore } from '../store/store';

describe('authSlice', () => {
  it('returns default unauthenticated state', () => {
    const state = authReducer(undefined, { type: 'unknown' });
    expect(state).toEqual(initialAuthState);
    expect(selectAuth({ auth: state })).toBe(state);
    expect(selectIsAuthenticated({ auth: state })).toBe(false);
  });

  it('handles login and logout actions', () => {
    const loggedIn = authReducer(initialAuthState, authLogin());
    expect(loggedIn.isAuthenticated).toBe(true);

    const loggedOut = authReducer(loggedIn, authLogout());
    expect(loggedOut.isAuthenticated).toBe(false);
  });

  it('persists and hydrates ANMS-AUTH via localStorage', () => {
    const store = createAppStore();
    store.dispatch(authLogin());
    expect(window.localStorage.getItem('ANMS-AUTH')).toBe(
      JSON.stringify({ isAuthenticated: true })
    );

    const hydratedStore = createAppStore();
    expect(selectIsAuthenticated(hydratedStore.getState())).toBe(true);

    hydratedStore.dispatch(authLogout());
    expect(window.localStorage.getItem('ANMS-AUTH')).toBe(
      JSON.stringify({ isAuthenticated: false })
    );
  });
});

describe('AuthGuard', () => {
  it('redirects unauthenticated users to /about', () => {
    const store = createAppStore({ auth: { isAuthenticated: false } });
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/examples/authenticated']}>
          <Routes>
            <Route path="/about" element={<div>About fallback</div>} />
            <Route
              path="/examples/authenticated"
              element={
                <AuthGuard>
                  <div>Secret content</div>
                </AuthGuard>
              }
            />
          </Routes>
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText('About fallback')).toBeInTheDocument();
    expect(screen.queryByText('Secret content')).not.toBeInTheDocument();
  });

  it('renders protected children when authenticated', () => {
    const store = createAppStore({ auth: { isAuthenticated: true } });
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/examples/authenticated']}>
          <Routes>
            <Route
              path="/examples/authenticated"
              element={
                <AuthGuard>
                  <div>Secret content</div>
                </AuthGuard>
              }
            />
          </Routes>
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText('Secret content')).toBeInTheDocument();
  });
});

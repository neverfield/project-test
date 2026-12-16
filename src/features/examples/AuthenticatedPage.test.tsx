import { act, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { AuthGuard } from '../../core/auth/AuthGuard';
import { authLogout } from '../../core/auth/authSlice';
import { ThemeDirectionProvider } from '../../core/i18n/ThemeDirectionProvider';
import { createAppStore } from '../../core/store/store';
import { createTestI18n } from '../../test/testI18n';
import AuthenticatedPage from './AuthenticatedPage';

describe('AuthenticatedPage', () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it('renders protected content when authenticated and redirects to /about on logout', () => {
    const store = createAppStore({
      preloadedState: { auth: { isAuthenticated: true } }
    });
    const i18n = createTestI18n('en');

    render(
      <I18nextProvider i18n={i18n}>
        <Provider store={store}>
          <ThemeDirectionProvider>
            <MemoryRouter initialEntries={['/examples/authenticated']}>
              <Routes>
                <Route
                  path="/about"
                  element={<div data-testid="about-fallback">About</div>}
                />
                <Route element={<AuthGuard />}>
                  <Route
                    path="/examples/authenticated"
                    element={<AuthenticatedPage />}
                  />
                </Route>
              </Routes>
            </MemoryRouter>
          </ThemeDirectionProvider>
        </Provider>
      </I18nextProvider>
    );

    expect(screen.getByTestId('authenticated-page')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Authenticated component' })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'This component is only accessible for authenticated users'
      )
    ).toBeInTheDocument();

    act(() => {
      store.dispatch(authLogout());
    });

    expect(screen.getByTestId('about-fallback')).toBeInTheDocument();
    expect(screen.queryByTestId('authenticated-page')).not.toBeInTheDocument();
  });
});

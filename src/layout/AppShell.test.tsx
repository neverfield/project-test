import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { ThemeDirectionProvider } from '../core/i18n/ThemeDirectionProvider';
import { notifySuccess } from '../core/notifications/notificationsSlice';
import { changeStickyHeader } from '../core/settings/settingsSlice';
import { createAppStore } from '../core/store/store';
import { createTestI18n } from '../test/testI18n';
import { AppShell } from './AppShell';

describe('AppShell', () => {
  afterEach(() => {
    window.localStorage.clear();
    document.documentElement.dir = 'ltr';
    document.documentElement.lang = 'en';
  });

  function renderShell(initialPath = '/about') {
    const store = createAppStore();
    const i18n = createTestI18n('en');
    const result = render(
      <MemoryRouter initialEntries={[initialPath]}>
        <I18nextProvider i18n={i18n}>
          <Provider store={store}>
            <ThemeDirectionProvider>
              <AppShell>
                <div>Main Page Body</div>
              </AppShell>
            </ThemeDirectionProvider>
          </Provider>
        </I18nextProvider>
      </MemoryRouter>
    );
    return { store, i18n, ...result };
  }

  it('renders toolbar, primary navigation, main content, and footer', () => {
    renderShell();
    expect(screen.getByTestId('app-shell')).toBeInTheDocument();
    expect(screen.getByTestId('app-toolbar')).toBeInTheDocument();
    expect(screen.getByTestId('app-footer')).toBeInTheDocument();
    expect(screen.getByText('Main Page Body')).toBeInTheDocument();
    expect(
      screen.getAllByRole('link', { name: 'About' }).length
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByRole('link', { name: 'Features' }).length
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByRole('link', { name: 'Examples' }).length
    ).toBeGreaterThan(0);
  });

  it('reflects sticky header toggle in toolbar position', () => {
    const { store } = renderShell();
    expect(screen.getByTestId('app-shell')).toHaveAttribute(
      'data-sticky-header',
      'true'
    );

    act(() => {
      store.dispatch(changeStickyHeader(false));
    });

    expect(screen.getByTestId('app-shell')).toHaveAttribute(
      'data-sticky-header',
      'false'
    );
  });

  it('handles login and logout via toolbar controls and persists ANMS-AUTH', async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(window.localStorage.getItem('ANMS-AUTH')).toBe(
      JSON.stringify({ isAuthenticated: true })
    );

    await user.click(screen.getByRole('button', { name: 'User menu' }));
    await user.click(screen.getByRole('menuitem', { name: 'Logout' }));
    expect(window.localStorage.getItem('ANMS-AUTH')).toBe(
      JSON.stringify({ isAuthenticated: false })
    );
  });

  it('displays Snackbar notifications dispatched to the store', () => {
    const { store } = renderShell();
    act(() => {
      store.dispatch(notifySuccess('Settings saved'));
    });
    expect(screen.getByText('Settings saved')).toBeInTheDocument();
    expect(screen.getByTestId('notification-snackbar')).toHaveAttribute(
      'data-severity',
      'success'
    );
  });
});

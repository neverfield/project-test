import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { AppContent } from './App';
import { createAppStore } from './core/store/store';
import { createTestI18n } from './test/testI18n';

describe('App integration', () => {
  afterEach(() => {
    window.localStorage.clear();
    document.documentElement.dir = 'ltr';
    document.documentElement.lang = 'en';
  });

  it('redirects / to /about and renders the application heading inside AppShell', async () => {
    const store = createAppStore();
    const i18n = createTestI18n('en');

    render(
      <MemoryRouter initialEntries={['/']}>
        <AppContent store={store} i18nInstance={i18n} />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', { name: 'React Material Starter' })
    ).toBeInTheDocument();
    expect(screen.getByTestId('app-shell')).toBeInTheDocument();
    expect(document.title).toBe('About - React Material Starter');
  });

  it('switches themes and language on /settings and persists ANMS-SETTINGS', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    const i18n = createTestI18n('en');

    render(
      <MemoryRouter initialEntries={['/settings']}>
        <AppContent store={store} i18nInstance={i18n} />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', { name: 'Settings' })
    ).toBeInTheDocument();

    await user.click(screen.getByLabelText('Color Theme'));
    await user.click(screen.getByRole('option', { name: 'Nature' }));

    expect(
      document.querySelector('[data-theme="nature-theme"]')
    ).not.toBeNull();
    expect(window.localStorage.getItem('ANMS-SETTINGS')).toContain(
      'NATURE-THEME'
    );

    await user.click(screen.getByLabelText('Language'));
    await user.click(screen.getByRole('option', { name: 'עברית' }));

    await waitFor(() => {
      expect(document.documentElement.dir).toBe('rtl');
    });
    expect(window.localStorage.getItem('ANMS-SETTINGS')).toContain('"he"');
  });

  it('blocks /examples/authenticated until signed in', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    const i18n = createTestI18n('en');

    render(
      <MemoryRouter initialEntries={['/examples/authenticated']}>
        <AppContent store={store} i18nInstance={i18n} />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', { name: 'React Material Starter' })
    ).toBeInTheDocument();
    expect(screen.queryByTestId('authenticated-page')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(store.getState().auth.isAuthenticated).toBe(true);
  });
});

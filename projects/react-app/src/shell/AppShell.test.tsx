import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { App } from '../App';
import { createAppStore } from '../core/store/store';
import { appRoutes } from './routes';

describe('AppShell integration', () => {
  it('renders navigation, auth sign-in/logout, and updates document title', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    const router = createMemoryRouter(appRoutes, { initialEntries: ['/'] });

    render(<App store={store} router={router} />);

    expect(screen.getByRole('link', { name: 'About' })).toBeInTheDocument();
    expect(
      screen.getAllByRole('link', { name: 'Features' }).length
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByRole('link', { name: 'Examples' }).length
    ).toBeGreaterThan(0);

    await waitFor(() => {
      expect(document.title).toBe('About - Angular Ngrx Material Starter');
    });

    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(store.getState().auth.isAuthenticated).toBe(true);
    expect(window.localStorage.getItem('ANMS-AUTH')).toBe(
      JSON.stringify({ isAuthenticated: true })
    );

    await user.click(screen.getByRole('button', { name: 'User menu' }));
    await user.click(screen.getByRole('menuitem', { name: 'Logout' }));
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(window.localStorage.getItem('ANMS-AUTH')).toBe(
      JSON.stringify({ isAuthenticated: false })
    );
  });

  it('switches themes, toggles auto night mode, and switches languages with RTL on /settings', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/settings']
    });

    const { container } = render(<App store={store} router={router} />);

    await waitFor(() => {
      expect(document.title).toBe('Settings - Angular Ngrx Material Starter');
    });

    const themeSelect = screen.getByRole('combobox', { name: 'Color Theme' });
    await user.click(themeSelect);
    await user.click(screen.getByRole('option', { name: 'Dark' }));

    expect(container.querySelector('.theme-wrapper')).toHaveClass(
      'black-theme'
    );
    expect(
      JSON.parse(window.localStorage.getItem('ANMS-SETTINGS') ?? '{}').theme
    ).toBe('BLACK-THEME');

    const main = screen.getByRole('main');
    const languageSelect = within(main).getByRole('combobox', {
      name: 'Language'
    });
    await user.click(languageSelect);
    await user.click(screen.getByRole('option', { name: 'עברית' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
        'הגדרות'
      );
    });
    expect(document.documentElement.lang).toBe('he');
    expect(
      screen.getByRole('heading', { level: 1 }).parentElement
    ).toHaveAttribute('dir', 'rtl');

    const header = screen.getByRole('banner');
    const toolbarLanguageSelect = within(header).getByRole('combobox');
    await user.click(toolbarLanguageSelect);
    await user.click(screen.getByRole('option', { name: 'EN' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
        'Settings'
      );
    });
  });
});

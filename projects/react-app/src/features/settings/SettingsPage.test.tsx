import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { App } from '../../App';
import { createAppStore } from '../../core/store/store';
import { appRoutes } from '../../shell/routes';

describe('SettingsPage', () => {
  it('dispatches sticky header, theme, auto night mode, and animations toggles', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/settings']
    });

    render(<App store={store} router={router} />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Settings' })
    ).toBeInTheDocument();

    const stickyToggle = screen.getByRole('switch', { name: 'Sticky header' });
    expect(stickyToggle).toBeChecked();
    await user.click(stickyToggle);
    expect(store.getState().settings.stickyHeader).toBe(false);

    const themeSelect = screen.getByRole('combobox', { name: 'Color Theme' });
    await user.click(themeSelect);
    await user.click(screen.getByRole('option', { name: 'Light' }));
    expect(store.getState().settings.theme).toBe('LIGHT-THEME');

    const nightModeToggle = screen.getByRole('switch', {
      name: /Auto night mode/i
    });
    expect(nightModeToggle).not.toBeChecked();
    await user.click(nightModeToggle);
    expect(store.getState().settings.autoNightMode).toBe(true);

    const pageAnimationsToggle = screen.getByRole('switch', {
      name: 'Navigation whole page transition'
    });
    expect(pageAnimationsToggle).toBeChecked();
    await user.click(pageAnimationsToggle);
    expect(store.getState().settings.pageAnimations).toBe(false);

    const elementsAnimationsToggle = screen.getByRole('switch', {
      name: 'Navigation page elements slide up'
    });
    expect(elementsAnimationsToggle).toBeChecked();
    await user.click(elementsAnimationsToggle);
    expect(store.getState().settings.elementsAnimations).toBe(false);

    const persisted = JSON.parse(
      window.localStorage.getItem('ANMS-SETTINGS') ?? '{}'
    );
    expect(persisted).toMatchObject({
      stickyHeader: false,
      theme: 'LIGHT-THEME',
      autoNightMode: true,
      pageAnimations: false,
      elementsAnimations: false
    });
  });

  it('disables page animations switch when pageAnimationsDisabled is set in state', () => {
    const store = createAppStore({
      settings: { pageAnimationsDisabled: true }
    });
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/settings']
    });

    render(<App store={store} router={router} />);

    const pageAnimationsToggle = screen.getByRole('switch', {
      name: 'Navigation whole page transition'
    });
    expect(pageAnimationsToggle).toBeDisabled();
    expect(pageAnimationsToggle).not.toBeChecked();
  });

  it('updates language from the settings select and applies RTL for Arabic', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/settings']
    });

    render(<App store={store} router={router} />);

    const main = screen.getByRole('main');
    const languageSelect = within(main).getByRole('combobox', {
      name: 'Language'
    });
    await user.click(languageSelect);
    await user.click(screen.getByRole('option', { name: 'اللغة العربية' }));

    expect(store.getState().settings.language).toBe('ar');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'الإعدادات'
    );
    expect(
      screen.getByRole('heading', { level: 1 }).parentElement
    ).toHaveAttribute('dir', 'rtl');
  });
});

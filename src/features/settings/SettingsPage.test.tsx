import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it } from 'vitest';
import { ThemeDirectionProvider } from '../../core/i18n/ThemeDirectionProvider';
import { changeAnimationsPageDisabled } from '../../core/settings/settingsSlice';
import { createAppStore } from '../../core/store/store';
import { createTestI18n } from '../../test/testI18n';
import SettingsPage from './SettingsPage';

describe('SettingsPage', () => {
  afterEach(() => {
    window.localStorage.clear();
    document.documentElement.dir = 'ltr';
    document.documentElement.lang = 'en';
  });

  function renderSettings(initialLanguage = 'en') {
    const store = createAppStore();
    const i18n = createTestI18n(initialLanguage);
    const result = render(
      <I18nextProvider i18n={i18n}>
        <Provider store={store}>
          <ThemeDirectionProvider>
            <SettingsPage />
          </ThemeDirectionProvider>
        </Provider>
      </I18nextProvider>
    );
    return { store, i18n, ...result };
  }

  it('renders General, Themes, and Animations sections with all controls', () => {
    renderSettings();

    expect(
      screen.getByRole('heading', { level: 1, name: 'Settings' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'General' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Themes' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Animations' })
    ).toBeInTheDocument();

    expect(screen.getByLabelText('Language')).toBeInTheDocument();
    expect(screen.getByLabelText('Color Theme')).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: 'Sticky header' })).toBeChecked();
    expect(
      screen.getByRole('switch', {
        name: 'Auto night mode (from 21:00 to 7:00)'
      })
    ).not.toBeChecked();
    expect(
      screen.getByRole('switch', {
        name: 'Navigation whole page transition'
      })
    ).toBeChecked();
    expect(
      screen.getByRole('switch', {
        name: 'Navigation page elements slide up'
      })
    ).toBeChecked();
  });

  it('updates sticky header setting and persists to localStorage', async () => {
    const user = userEvent.setup();
    const { store } = renderSettings();

    const toggle = screen.getByRole('switch', { name: 'Sticky header' });
    await user.click(toggle);

    expect(store.getState().settings.stickyHeader).toBe(false);
    expect(toggle).not.toBeChecked();
    expect(window.localStorage.getItem('ANMS-SETTINGS')).toContain(
      '"stickyHeader":false'
    );
  });

  it('updates theme selection and applies the active theme class', async () => {
    const user = userEvent.setup();
    const { store } = renderSettings();

    await user.click(screen.getByLabelText('Color Theme'));
    await user.click(screen.getByRole('option', { name: 'Light' }));

    expect(store.getState().settings.theme).toBe('LIGHT-THEME');
    expect(document.querySelector('[data-theme="light-theme"]')).not.toBeNull();
  });

  it('updates language selection with localized tooltips and RTL direction', async () => {
    const user = userEvent.setup();
    const { store } = renderSettings();

    await user.click(screen.getByLabelText('Language'));
    const hebrewOption = screen.getByRole('option', { name: 'עברית' });
    expect(hebrewOption).toHaveAttribute('title', 'Hebrew');

    await user.click(hebrewOption);

    expect(store.getState().settings.language).toBe('he');
    await waitFor(() => {
      expect(document.documentElement.dir).toBe('rtl');
    });
  });

  it('toggles auto night mode setting', async () => {
    const user = userEvent.setup();
    const { store } = renderSettings();

    const toggle = screen.getByRole('switch', {
      name: 'Auto night mode (from 21:00 to 7:00)'
    });
    await user.click(toggle);

    expect(store.getState().settings.autoNightMode).toBe(true);
    expect(toggle).toBeChecked();
  });

  it('toggles page and element animations and reflects state on wrapper', async () => {
    const user = userEvent.setup();
    const { store } = renderSettings();

    const wrapper = document.querySelector('[data-route-animations]');
    expect(wrapper).toHaveAttribute('data-route-animations', 'ALL');

    const pageToggle = screen.getByRole('switch', {
      name: 'Navigation whole page transition'
    });
    await user.click(pageToggle);

    expect(store.getState().settings.pageAnimations).toBe(false);
    expect(wrapper).toHaveAttribute('data-route-animations', 'ELEMENTS');
    expect(wrapper).toHaveAttribute('data-page-animations', 'false');

    const elementsToggle = screen.getByRole('switch', {
      name: 'Navigation page elements slide up'
    });
    await user.click(elementsToggle);

    expect(store.getState().settings.elementsAnimations).toBe(false);
    expect(wrapper).toHaveAttribute('data-route-animations', 'NONE');
    expect(wrapper).toHaveAttribute('data-elements-animations', 'false');
  });

  it('disables page animations switch when pageAnimationsDisabled is set in state', () => {
    const store = createAppStore();
    store.dispatch(changeAnimationsPageDisabled(true));
    const i18n = createTestI18n('en');

    render(
      <I18nextProvider i18n={i18n}>
        <Provider store={store}>
          <ThemeDirectionProvider>
            <SettingsPage />
          </ThemeDirectionProvider>
        </Provider>
      </I18nextProvider>
    );

    const pageToggle = screen.getByRole('switch', {
      name: 'Navigation whole page transition'
    });
    expect(pageToggle).toBeDisabled();
    expect(pageToggle).not.toBeChecked();
  });
});

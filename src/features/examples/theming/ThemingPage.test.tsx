import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { Provider } from 'react-redux';
import { describe, expect, it } from 'vitest';
import { ThemeDirectionProvider } from '../../../core/i18n/ThemeDirectionProvider';
import { changeTheme } from '../../../core/settings/settingsSlice';
import { createAppStore } from '../../../core/store/store';
import { createTestI18n } from '../../../test/testI18n';
import ThemingPage from './ThemingPage';

describe('ThemingPage', () => {
  it('renders parent and nested child sections with scoped theme explanation', () => {
    const store = createAppStore();
    const i18n = createTestI18n('en');

    render(
      <I18nextProvider i18n={i18n}>
        <Provider store={store}>
          <ThemeDirectionProvider>
            <ThemingPage />
          </ThemeDirectionProvider>
        </Provider>
      </I18nextProvider>
    );

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Theme scoping with nested components'
      })
    ).toBeInTheDocument();
    expect(screen.getByTestId('theming-parent-heading')).toHaveTextContent(
      'parent works!'
    );
    expect(screen.getByTestId('theming-child-heading')).toHaveTextContent(
      'childs h1'
    );
    expect(screen.getByTestId('theming-child-description')).toHaveTextContent(
      'child works!'
    );
    expect(screen.getByTestId('theming-code-snippet')).toBeInTheDocument();
  });

  it('inherits theme palette colors from the active MUI theme without leaking parent heading styles to child', () => {
    const store = createAppStore();
    store.dispatch(changeTheme('NATURE-THEME'));
    const i18n = createTestI18n('en');

    render(
      <I18nextProvider i18n={i18n}>
        <Provider store={store}>
          <ThemeDirectionProvider>
            <ThemingPage />
          </ThemeDirectionProvider>
        </Provider>
      </I18nextProvider>
    );

    const parentHeadingColor = getComputedStyle(
      screen.getByTestId('theming-parent-heading')
    ).color;
    const childHeadingColor = getComputedStyle(
      screen.getByTestId('theming-child-heading')
    ).color;
    const childDescriptionColor = getComputedStyle(
      screen.getByTestId('theming-child-description')
    ).color;

    expect(parentHeadingColor).not.toBe(childHeadingColor);
    expect(childDescriptionColor).not.toBe(parentHeadingColor);
  });
});

import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { Provider } from 'react-redux';
import { describe, expect, it } from 'vitest';
import { ThemeDirectionProvider } from '../../../core/i18n/ThemeDirectionProvider';
import { createAppStore } from '../../../core/store/store';
import { createTestI18n } from '../../../test/testI18n';
import { AnmsCounterButton, COUNTER_BUTTON_TAG } from './counterButtonElement';
import ElementsPage from './ElementsPage';

describe('ElementsPage', () => {
  function renderElements() {
    const store = createAppStore();
    const i18n = createTestI18n('en');

    return render(
      <I18nextProvider i18n={i18n}>
        <Provider store={store}>
          <ThemeDirectionProvider>
            <ElementsPage />
          </ThemeDirectionProvider>
        </Provider>
      </I18nextProvider>
    );
  }

  it('registers the custom element and renders the initial counter at 0', () => {
    renderElements();

    expect(customElements.get(COUNTER_BUTTON_TAG)).toBe(AnmsCounterButton);
    expect(screen.getByTestId('elements-counter')).toHaveTextContent(
      'Counter: 0'
    );

    const customEl = screen.getByTestId<AnmsCounterButton>(
      'elements-counter-button'
    );
    expect(customEl.tagName.toLowerCase()).toBe(COUNTER_BUTTON_TAG);
    expect(customEl.count).toBe(0);
    expect(customEl.label).toBe('Increment');
  });

  it('increments counter via React 19 native custom element event listener and resets to 0', async () => {
    const user = userEvent.setup();
    renderElements();

    const customEl = screen.getByTestId<AnmsCounterButton>(
      'elements-counter-button'
    );
    const shadowButton = customEl.shadowRoot?.querySelector('button');
    expect(shadowButton).not.toBeNull();

    act(() => {
      shadowButton?.click();
      shadowButton?.click();
    });

    expect(screen.getByTestId('elements-counter')).toHaveTextContent(
      'Counter: 2'
    );
    expect(customEl.count).toBe(2);

    await user.click(screen.getByTestId('elements-reset-button'));
    expect(screen.getByTestId('elements-counter')).toHaveTextContent(
      'Counter: 0'
    );
    expect(customEl.count).toBe(0);
  });
});

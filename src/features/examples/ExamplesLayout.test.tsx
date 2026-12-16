import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { authLogin } from '../../core/auth/authSlice';
import { ThemeDirectionProvider } from '../../core/i18n/ThemeDirectionProvider';
import { createAppStore } from '../../core/store/store';
import { createTestI18n } from '../../test/testI18n';
import ExamplesLayout from './ExamplesLayout';

describe('ExamplesLayout', () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  function renderExamplesLayout(initialPath = '/examples/todos') {
    const store = createAppStore();
    const i18n = createTestI18n('en');

    const result = render(
      <I18nextProvider i18n={i18n}>
        <Provider store={store}>
          <ThemeDirectionProvider>
            <MemoryRouter initialEntries={[initialPath]}>
              <Routes>
                <Route path="/examples" element={<ExamplesLayout />}>
                  <Route path="todos" element={<div>Todos Outlet</div>} />
                  <Route
                    path="stock-market"
                    element={<div>Stock Market Outlet</div>}
                  />
                  <Route
                    path="authenticated"
                    element={<div>Auth Outlet</div>}
                  />
                </Route>
              </Routes>
            </MemoryRouter>
          </ThemeDirectionProvider>
        </Provider>
      </I18nextProvider>
    );

    return { store, ...result };
  }

  it('renders all 9 example tabs and marks the active route tab selected', () => {
    renderExamplesLayout('/examples/todos');

    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(9);
    expect(screen.getByRole('tab', { name: 'Todos' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(screen.getByText('Todos Outlet')).toBeInTheDocument();
  });

  it('disables the Auth tab when unauthenticated and enables it after login', () => {
    const { store } = renderExamplesLayout('/examples/todos');

    const authTab = screen.getByRole('tab', { name: 'Auth' });
    expect(authTab).toHaveAttribute('aria-disabled', 'true');

    act(() => {
      store.dispatch(authLogin());
    });
    expect(screen.getByRole('tab', { name: 'Auth' })).not.toHaveAttribute(
      'aria-disabled',
      'true'
    );
  });

  it('switches example outlets when clicking another tab', async () => {
    const user = userEvent.setup();
    renderExamplesLayout('/examples/todos');

    await user.click(screen.getByRole('tab', { name: 'Stocks' }));

    expect(screen.getByRole('tab', { name: 'Stocks' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(screen.getByText('Stock Market Outlet')).toBeInTheDocument();
  });
});

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { Provider } from 'react-redux';
import { describe, expect, it } from 'vitest';
import { ThemeDirectionProvider } from '../../../core/i18n/ThemeDirectionProvider';
import { createAppStore } from '../../../core/store/store';
import { createTestI18n } from '../../../test/testI18n';
import SimpleStateManagementPage from './SimpleStateManagementPage';

describe('SimpleStateManagementPage', () => {
  function renderPage() {
    const store = createAppStore();
    const i18n = createTestI18n('en');

    return render(
      <I18nextProvider i18n={i18n}>
        <Provider store={store}>
          <ThemeDirectionProvider>
            <SimpleStateManagementPage />
          </ThemeDirectionProvider>
        </Provider>
      </I18nextProvider>
    );
  }

  it('renders the initial 3 users and validates min length on submit', async () => {
    const user = userEvent.setup();
    renderPage();

    expect(screen.getAllByTestId('ssm-user-card')).toHaveLength(3);

    await user.type(screen.getByTestId('ssm-username-input'), 'abc');
    await user.click(screen.getByTestId('ssm-submit-button'));

    expect(
      screen.getByText('Please provide at least 5 characters')
    ).toBeInTheDocument();
    expect(screen.getAllByText('Please provide value')).toHaveLength(2);
  });

  it('adds, edits, and deletes users via React Context + useReducer', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByTestId('ssm-username-input'), 'turing');
    await user.type(screen.getByTestId('ssm-name-input'), 'Alans');
    await user.type(screen.getByTestId('ssm-surname-input'), 'Turing');
    await user.click(screen.getByTestId('ssm-submit-button'));

    const cardsAfterAdd = screen.getAllByTestId('ssm-user-card');
    expect(cardsAfterAdd).toHaveLength(4);
    const addedCard = cardsAfterAdd[3];
    if (!addedCard) {
      throw new Error('Expected added user card');
    }
    expect(addedCard).toHaveTextContent('Alans Turing');
    expect(addedCard).toHaveTextContent('@turing');

    await user.click(
      within(addedCard).getByRole('button', { name: 'Edit user' })
    );
    expect(screen.getByTestId('ssm-form-heading')).toHaveTextContent(
      'Edit existing user'
    );

    const nameInput = screen.getByTestId('ssm-name-input');
    await user.clear(nameInput);
    await user.type(nameInput, 'AlanM');
    await user.click(screen.getByTestId('ssm-submit-button'));

    const editedCard = screen.getAllByTestId('ssm-user-card')[3];
    if (!editedCard) {
      throw new Error('Expected edited user card');
    }
    expect(editedCard).toHaveTextContent('AlanM Turing');

    await user.click(
      within(editedCard).getByRole('button', {
        name: /delete/i
      })
    );
    expect(screen.getAllByTestId('ssm-user-card')).toHaveLength(3);
  });
});

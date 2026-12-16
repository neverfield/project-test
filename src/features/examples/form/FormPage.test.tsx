import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it } from 'vitest';
import { ThemeDirectionProvider } from '../../../core/i18n/ThemeDirectionProvider';
import { NotificationSnackbar } from '../../../core/notifications/NotificationSnackbar';
import { createAppStore } from '../../../core/store/store';
import { createTestI18n } from '../../../test/testI18n';
import { examplesInitialState } from '../examplesReducer';
import FormPage from './FormPage';
import { formInitialState, type FormState } from './formSlice';

describe('FormPage', () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  function renderForm(formState: FormState = formInitialState) {
    const store = createAppStore({
      preloadedState: {
        examples: {
          ...examplesInitialState,
          form: formState
        }
      }
    });
    const i18n = createTestI18n('en');

    const result = render(
      <I18nextProvider i18n={i18n}>
        <Provider store={store}>
          <ThemeDirectionProvider>
            <FormPage />
            <NotificationSnackbar />
          </ThemeDirectionProvider>
        </Provider>
      </I18nextProvider>
    );

    return { store, ...result };
  }

  it('shows validation errors on submit when required fields are empty or invalid', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByTestId('form-email-input'), 'not-an-email');
    await user.type(screen.getByTestId('form-description-input'), 'short');
    await user.click(screen.getByTestId('form-send-button'));

    expect(screen.getByText('Username is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(screen.getByText('E-mail should be valid')).toBeInTheDocument();
    expect(screen.getByText('Birthday is required')).toBeInTheDocument();
    expect(
      screen.getByText('Description should be longer than 10')
    ).toBeInTheDocument();
  });

  it('saves form values to Redux and ANMS-EXAMPLES.FORM with masked password', async () => {
    const user = userEvent.setup();
    const { store } = renderForm();

    await user.type(screen.getByTestId('form-username-input'), 'alice');
    await user.type(screen.getByTestId('form-password-input'), 'hunter2');
    await user.type(
      screen.getByTestId('form-email-input'),
      'alice@example.com'
    );
    await user.click(screen.getByTestId('form-save-button'));

    expect(store.getState().examples.form.form.username).toBe('alice');
    expect(store.getState().examples.form.form.password).toBe('*******');
    expect(window.localStorage.getItem('ANMS-EXAMPLES.FORM')).toContain(
      'alice@example.com'
    );
    expect(window.localStorage.getItem('ANMS-EXAMPLES.FORM')).not.toContain(
      'hunter2'
    );
  });

  it('disables Save button and automatically persists edits when Auto Save is enabled', async () => {
    const user = userEvent.setup();
    renderForm();

    const autosaveSwitch = screen.getByRole('switch', { name: 'Auto Save' });
    await user.click(autosaveSwitch);
    expect(screen.getByTestId('form-save-button')).toBeDisabled();

    await user.type(screen.getByTestId('form-username-input'), 'autosaved');
    expect(window.localStorage.getItem('ANMS-EXAMPLES.FORM')).toContain(
      'autosaved'
    );
  });

  it('submits a valid form with gift request notification and supports Reset', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByTestId('form-username-input'), 'tester');
    await user.type(screen.getByTestId('form-password-input'), 'secret123');
    await user.type(
      screen.getByTestId('form-email-input'),
      'tester@example.com'
    );
    await user.type(screen.getByTestId('form-birthday-input'), '1995-04-12');
    await user.type(
      screen.getByTestId('form-description-input'),
      'A sufficiently long description for the reactive form'
    );
    await user.click(screen.getByRole('checkbox', { name: 'Request a gift.' }));
    await user.click(screen.getByTestId('form-send-button'));

    expect(screen.getByTestId('notification-snackbar')).toHaveTextContent(
      'Gift sent! : Clap'
    );

    await user.click(screen.getByTestId('form-reset-button'));
    expect(screen.getByTestId('form-username-input')).toHaveValue('');
    expect(screen.getByTestId('form-email-input')).toHaveValue('');
    expect(window.localStorage.getItem('ANMS-EXAMPLES.FORM')).toContain(
      '"username":""'
    );
  });
});

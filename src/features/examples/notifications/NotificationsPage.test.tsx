import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { Provider } from 'react-redux';
import { describe, expect, it } from 'vitest';
import { ThemeDirectionProvider } from '../../../core/i18n/ThemeDirectionProvider';
import { NotificationSnackbar } from '../../../core/notifications/NotificationSnackbar';
import { createAppStore } from '../../../core/store/store';
import { createTestI18n } from '../../../test/testI18n';
import NotificationsPage from './NotificationsPage';

describe('NotificationsPage', () => {
  function renderNotifications() {
    const store = createAppStore();
    const i18n = createTestI18n('en');

    return render(
      <I18nextProvider i18n={i18n}>
        <Provider store={store}>
          <ThemeDirectionProvider>
            <NotificationsPage />
            <NotificationSnackbar />
          </ThemeDirectionProvider>
        </Provider>
      </I18nextProvider>
    );
  }

  it.each([
    {
      testId: 'notifications-btn-default',
      severity: 'default',
      message: 'Default message'
    },
    {
      testId: 'notifications-btn-info',
      severity: 'info',
      message: 'Info message'
    },
    {
      testId: 'notifications-btn-success',
      severity: 'success',
      message: 'Success message'
    },
    {
      testId: 'notifications-btn-warning',
      severity: 'warning',
      message: 'Warning message'
    },
    {
      testId: 'notifications-btn-error',
      severity: 'error',
      message: 'Error message'
    }
  ])(
    'dispatches $severity snackbar notification when clicking $testId',
    async ({ testId, severity, message }) => {
      const user = userEvent.setup();
      renderNotifications();

      await user.click(screen.getByTestId(testId));

      const snackbar = screen.getByTestId('notification-snackbar');
      expect(snackbar).toHaveAttribute('data-severity', severity);
      expect(snackbar).toHaveTextContent(message);
    }
  );
});

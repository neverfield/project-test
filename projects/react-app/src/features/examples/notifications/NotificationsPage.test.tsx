import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { App } from '../../../App';
import { createAppStore } from '../../../core/store/store';
import { appRoutes } from '../../../shell/routes';

describe('NotificationsPage', () => {
  it('triggers all 5 notification severities with expected messages and durations', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/examples/notifications']
    });

    render(<App store={store} router={router} />);

    await waitFor(() => {
      expect(document.title).toBe(
        'Notifications - Angular Ngrx Material Starter'
      );
    });

    expect(
      screen.getByRole('heading', { level: 1, name: 'Notifications' })
    ).toBeInTheDocument();

    const cases = [
      {
        button: 'Default',
        message: 'Default message',
        severity: 'default',
        duration: 2000
      },
      {
        button: 'Info',
        message: 'Info message',
        severity: 'info',
        duration: 2000
      },
      {
        button: 'Success',
        message: 'Success message',
        severity: 'success',
        duration: 2000
      },
      {
        button: 'Warning',
        message: 'Warning message',
        severity: 'warn',
        duration: 2500
      },
      {
        button: 'Error',
        message: 'Error message',
        severity: 'error',
        duration: 3000
      }
    ] as const;

    for (const item of cases) {
      await user.click(screen.getByRole('button', { name: item.button }));
      expect(screen.getByText(item.message)).toBeInTheDocument();
      expect(store.getState().notifications.current).toMatchObject({
        message: item.message,
        severity: item.severity,
        duration: item.duration
      });
    }
  });
});

import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, expect, it } from 'vitest';

import { NotificationSnackbar } from './NotificationSnackbar';
import {
  dismissNotification,
  getNotificationConfig,
  notifyDefault,
  notifyError,
  notifyInfo,
  notifySuccess,
  notifyWarn,
  selectCurrentNotification
} from './notificationsSlice';
import { createAppStore } from '../store/store';
import { ThemeRegistry } from '../theme/ThemeRegistry';

describe('notifications', () => {
  it('maps each severity to exact Angular durations and panel classes', () => {
    expect(getNotificationConfig('default')).toEqual({
      duration: 2000,
      panelClass: 'default-notification-overlay'
    });
    expect(getNotificationConfig('info')).toEqual({
      duration: 2000,
      panelClass: 'info-notification-overlay'
    });
    expect(getNotificationConfig('success')).toEqual({
      duration: 2000,
      panelClass: 'success-notification-overlay'
    });
    expect(getNotificationConfig('warn')).toEqual({
      duration: 2500,
      panelClass: 'warning-notification-overlay'
    });
    expect(getNotificationConfig('error')).toEqual({
      duration: 3000,
      panelClass: 'error-notification-overlay'
    });
  });

  it('dispatches all 5 notification severities and renders NotificationSnackbar', () => {
    const store = createAppStore();

    store.dispatch(notifyDefault('Default msg'));
    expect(selectCurrentNotification(store.getState())?.duration).toBe(2000);

    store.dispatch(notifyInfo('Info msg'));
    expect(selectCurrentNotification(store.getState())?.duration).toBe(2000);

    store.dispatch(notifySuccess('Success msg'));
    expect(selectCurrentNotification(store.getState())?.duration).toBe(2000);

    store.dispatch(notifyWarn('Warn msg'));
    expect(selectCurrentNotification(store.getState())?.duration).toBe(2500);

    store.dispatch(notifyError('Error msg'));
    expect(selectCurrentNotification(store.getState())?.duration).toBe(3000);

    render(
      <Provider store={store}>
        <ThemeRegistry>
          <NotificationSnackbar />
        </ThemeRegistry>
      </Provider>
    );

    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Error msg');
    expect(status).toHaveClass('error-notification-overlay');

    store.dispatch(dismissNotification());
    expect(selectCurrentNotification(store.getState())).toBeNull();
  });
});

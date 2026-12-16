import { describe, expect, it } from 'vitest';
import {
  dismissNotification,
  notificationsInitialState,
  notificationsReducer,
  notifyDefault,
  notifyError,
  notifyInfo,
  notifySuccess,
  notifyWarning,
  selectCurrentNotification
} from './notificationsSlice';

describe('notificationsSlice', () => {
  it('supports all 5 severities with expected durations', () => {
    const cases = [
      {
        action: notifyDefault('Default msg'),
        severity: 'default',
        duration: 2000
      },
      { action: notifyInfo('Info msg'), severity: 'info', duration: 2000 },
      {
        action: notifySuccess('Success msg'),
        severity: 'success',
        duration: 2000
      },
      {
        action: notifyWarning('Warn msg'),
        severity: 'warning',
        duration: 2500
      },
      { action: notifyError('Error msg'), severity: 'error', duration: 3000 }
    ] as const;

    for (const testCase of cases) {
      const state = notificationsReducer(
        notificationsInitialState,
        testCase.action
      );
      const current = selectCurrentNotification({ notifications: state });
      expect(current).not.toBeNull();
      expect(current?.severity).toBe(testCase.severity);
      expect(current?.duration).toBe(testCase.duration);
    }
  });

  it('clears the current notification on dismiss', () => {
    const shown = notificationsReducer(
      notificationsInitialState,
      notifySuccess('Saved')
    );
    expect(shown.current).not.toBeNull();

    const dismissed = notificationsReducer(shown, dismissNotification());
    expect(dismissed.current).toBeNull();
  });
});

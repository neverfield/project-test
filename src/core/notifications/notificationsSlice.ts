import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type NotificationSeverity =
  'default' | 'info' | 'success' | 'warning' | 'error';

export interface NotificationItem {
  id: number;
  message: string;
  severity: NotificationSeverity;
  duration: number;
}

export interface NotificationsState {
  current: NotificationItem | null;
}

const DEFAULT_DURATIONS: Record<NotificationSeverity, number> = {
  default: 2000,
  info: 2000,
  success: 2000,
  warning: 2500,
  error: 3000
};

let nextNotificationId = 1;

export const notificationsInitialState: NotificationsState = {
  current: null
};

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState: notificationsInitialState,
  reducers: {
    showNotification: {
      reducer(state, action: PayloadAction<NotificationItem>) {
        state.current = action.payload;
      },
      prepare(
        message: string,
        severity: NotificationSeverity = 'default',
        duration?: number
      ) {
        return {
          payload: {
            id: nextNotificationId++,
            message,
            severity,
            duration: duration ?? DEFAULT_DURATIONS[severity]
          }
        };
      }
    },
    dismissNotification(state) {
      state.current = null;
    }
  }
});

export const { showNotification, dismissNotification } =
  notificationsSlice.actions;

export const notifyDefault = (message: string) =>
  showNotification(message, 'default');
export const notifyInfo = (message: string) =>
  showNotification(message, 'info');
export const notifySuccess = (message: string) =>
  showNotification(message, 'success');
export const notifyWarning = (message: string) =>
  showNotification(message, 'warning');
export const notifyError = (message: string) =>
  showNotification(message, 'error');

export const notificationsReducer = notificationsSlice.reducer;

export interface NotificationsSliceState {
  notifications: NotificationsState;
}

export const selectCurrentNotification = (
  state: NotificationsSliceState
): NotificationItem | null => state.notifications.current;

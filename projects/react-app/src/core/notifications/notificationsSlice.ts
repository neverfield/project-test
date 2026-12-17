import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export type NotificationSeverity =
  'default' | 'info' | 'success' | 'warn' | 'error';

export type NotificationAction = {
  type: 'UNDO_TODO_TOGGLE';
  todoId: string;
  todoName: string;
  revertedDone: boolean;
};

export interface NotificationMessage {
  id: number;
  message: string;
  severity: NotificationSeverity;
  duration: number;
  panelClass: string;
  actionLabel?: string;
  action?: NotificationAction;
}

export interface NotificationsState {
  current: NotificationMessage | null;
  nextId: number;
}

export const initialNotificationsState: NotificationsState = {
  current: null,
  nextId: 1
};

export function getNotificationConfig(severity: NotificationSeverity): {
  duration: number;
  panelClass: string;
} {
  switch (severity) {
    case 'default':
      return {
        duration: 2000,
        panelClass: 'default-notification-overlay'
      };
    case 'info':
      return {
        duration: 2000,
        panelClass: 'info-notification-overlay'
      };
    case 'success':
      return {
        duration: 2000,
        panelClass: 'success-notification-overlay'
      };
    case 'warn':
      return {
        duration: 2500,
        panelClass: 'warning-notification-overlay'
      };
    case 'error':
      return {
        duration: 3000,
        panelClass: 'error-notification-overlay'
      };
    default: {
      const exhaustiveCheck: never = severity;
      throw new Error(
        `Unhandled notification severity: ${String(exhaustiveCheck)}`
      );
    }
  }
}

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState: initialNotificationsState,
  reducers: {
    showNotification(
      state,
      action: PayloadAction<{
        message: string;
        severity: NotificationSeverity;
        duration?: number;
        panelClass?: string;
        actionLabel?: string;
        action?: NotificationAction;
      }>
    ) {
      const defaults = getNotificationConfig(action.payload.severity);
      state.current = {
        id: state.nextId,
        message: action.payload.message,
        severity: action.payload.severity,
        duration: action.payload.duration ?? defaults.duration,
        panelClass: action.payload.panelClass ?? defaults.panelClass,
        actionLabel: action.payload.actionLabel,
        action: action.payload.action
      };
      state.nextId += 1;
    },
    dismissNotification(state) {
      state.current = null;
    }
  }
});

export const { showNotification, dismissNotification } =
  notificationsSlice.actions;

export const notifyDefault = (message: string) =>
  showNotification({ message, severity: 'default' });
export const notifyInfo = (message: string) =>
  showNotification({ message, severity: 'info' });
export const notifySuccess = (message: string) =>
  showNotification({ message, severity: 'success' });
export const notifyWarn = (message: string) =>
  showNotification({ message, severity: 'warn' });
export const notifyError = (message: string) =>
  showNotification({ message, severity: 'error' });

export const notificationsReducer = notificationsSlice.reducer;

export const selectCurrentNotification = (state: {
  notifications: NotificationsState;
}): NotificationMessage | null => state.notifications.current;

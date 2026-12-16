import { Alert, Snackbar, SnackbarContent } from '@mui/material';
import { useTheme, type Theme } from '@mui/material/styles';
import type { SyntheticEvent } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  dismissNotification,
  selectCurrentNotification,
  type NotificationSeverity
} from './notificationsSlice';

function getNotificationColors(
  severity: NotificationSeverity,
  palette: Theme['palette']
): { backgroundColor: string; color: string } {
  switch (severity) {
    case 'default':
      return {
        backgroundColor: palette.grey[800],
        color: palette.common.white
      };
    case 'info':
      return {
        backgroundColor: palette.secondary.main,
        color: palette.secondary.contrastText
      };
    case 'success':
      return {
        backgroundColor: palette.success.main,
        color: palette.success.contrastText
      };
    case 'warning':
      return {
        backgroundColor: palette.warning.main,
        color: palette.warning.contrastText
      };
    case 'error':
      return {
        backgroundColor: palette.error.main,
        color: palette.error.contrastText
      };
    default: {
      const exhaustiveCheck: never = severity;
      throw new Error(`Unhandled severity: ${String(exhaustiveCheck)}`);
    }
  }
}

export function NotificationSnackbar() {
  const notification = useAppSelector(selectCurrentNotification);
  const dispatch = useAppDispatch();
  const theme = useTheme();

  const handleClose = (
    _event?: SyntheticEvent | Event | null,
    reason?: string
  ) => {
    if (reason === 'clickaway') {
      return;
    }
    dispatch(dismissNotification());
  };

  if (!notification) {
    return null;
  }

  const colors = getNotificationColors(notification.severity, theme.palette);

  return (
    <Snackbar
      key={notification.id}
      open
      autoHideDuration={notification.duration}
      onClose={handleClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      data-testid="notification-snackbar"
      data-severity={notification.severity}
    >
      {notification.severity === 'default' ? (
        <SnackbarContent
          message={notification.message}
          sx={{
            backgroundColor: colors.backgroundColor,
            color: colors.color
          }}
        />
      ) : (
        <Alert
          onClose={handleClose}
          severity={notification.severity}
          variant="filled"
          sx={{
            width: '100%',
            backgroundColor: colors.backgroundColor,
            color: colors.color
          }}
        >
          {notification.message}
        </Alert>
      )}
    </Snackbar>
  );
}

import Snackbar from '@mui/material/Snackbar';
import SnackbarContent from '@mui/material/SnackbarContent';
import { useTheme } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';

import {
  dismissNotification,
  selectCurrentNotification
} from './notificationsSlice';
import type { NotificationSeverity } from './notificationsSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';

function getSeverityColors(
  severity: NotificationSeverity,
  theme: Theme
): { backgroundColor: string; color: string } {
  switch (severity) {
    case 'default':
      return {
        backgroundColor: '#323232',
        color: '#ffffff'
      };
    case 'info':
      return {
        backgroundColor: theme.palette.secondary.main,
        color: theme.palette.secondary.contrastText
      };
    case 'success':
      return {
        backgroundColor: theme.palette.success.main,
        color: theme.palette.success.contrastText
      };
    case 'warn':
      return {
        backgroundColor: theme.palette.warning.main,
        color: theme.palette.warning.contrastText
      };
    case 'error':
      return {
        backgroundColor: theme.palette.error.main,
        color: theme.palette.error.contrastText
      };
    default: {
      const exhaustiveCheck: never = severity;
      throw new Error(
        `Unhandled notification severity: ${String(exhaustiveCheck)}`
      );
    }
  }
}

export function NotificationSnackbar() {
  const dispatch = useAppDispatch();
  const notification = useAppSelector(selectCurrentNotification);
  const theme = useTheme();

  if (!notification) {
    return null;
  }

  const colors = getSeverityColors(notification.severity, theme);

  return (
    <Snackbar
      key={notification.id}
      open
      autoHideDuration={notification.duration}
      onClose={(_event, reason) => {
        if (reason === 'clickaway') {
          return;
        }
        dispatch(dismissNotification());
      }}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      <SnackbarContent
        className={notification.panelClass}
        message={notification.message}
        role="status"
        sx={{
          backgroundColor: colors.backgroundColor,
          color: colors.color,
          fontWeight: 500
        }}
      />
    </Snackbar>
  );
}

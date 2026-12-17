import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import SnackbarContent from '@mui/material/SnackbarContent';
import { useTheme } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

import { toggleTodo } from '../../features/examples/todos/todosSlice';
import {
  dismissNotification,
  selectCurrentNotification,
  showNotification
} from './notificationsSlice';
import type {
  NotificationAction,
  NotificationSeverity
} from './notificationsSlice';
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
  const { t } = useTranslation();

  if (!notification) {
    return null;
  }

  const colors = getSeverityColors(notification.severity, theme);

  const handleNotificationAction = (action: NotificationAction) => {
    switch (action.type) {
      case 'UNDO_TODO_TOGGLE': {
        dispatch(toggleTodo({ id: action.todoId }));
        const newStatus = t(
          `anms.examples.todos.filter.${action.revertedDone ? 'done' : 'active'}`
        );
        const undo = t('anms.examples.todos.undo');
        const toggledMessage = t('anms.examples.todos.toggle.notification', {
          name: action.todoName
        });
        dispatch(
          showNotification({
            message: `${toggledMessage} ${newStatus}`,
            severity: 'default',
            duration: 2500,
            panelClass: 'todos-notification-overlay',
            actionLabel: undo,
            action: {
              type: 'UNDO_TODO_TOGGLE',
              todoId: action.todoId,
              todoName: action.todoName,
              revertedDone: !action.revertedDone
            }
          })
        );
        return;
      }
      default: {
        const exhaustiveCheck: never = action.type;
        throw new Error(
          `Unhandled notification action: ${String(exhaustiveCheck)}`
        );
      }
    }
  };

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
        action={
          notification.actionLabel && notification.action ? (
            <Button
              size="small"
              variant="contained"
              color="secondary"
              onClick={() => {
                if (notification.action) {
                  handleNotificationAction(notification.action);
                }
              }}
              sx={{
                borderRadius: '2px',
                fontWeight: 500,
                boxShadow: 'none'
              }}
            >
              {notification.actionLabel}
            </Button>
          ) : undefined
        }
        sx={{
          backgroundColor: colors.backgroundColor,
          color: colors.color,
          fontWeight: 500
        }}
      />
    </Snackbar>
  );
}

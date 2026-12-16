import { Box, Button, Stack, Typography } from '@mui/material';
import { useTheme, type Theme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import { ROUTE_ANIMATIONS_ELEMENTS } from '../../../core/animations/routeAnimations';
import type { NotificationSeverity } from '../../../core/notifications/notificationsSlice';
import { useNotifications } from '../../../core/notifications/useNotifications';

interface NotificationRowConfig {
  severity: NotificationSeverity;
  titleKey: string;
  descriptionKey: string;
  testId: string;
  getColors: (palette: Theme['palette']) => {
    backgroundColor: string;
    color: string;
  };
}

const NOTIFICATION_ROWS: ReadonlyArray<NotificationRowConfig> = [
  {
    severity: 'default',
    titleKey: 'anms.examples.notifications.default.title',
    descriptionKey: 'anms.examples.notifications.default.description',
    testId: 'notifications-btn-default',
    getColors: (palette) => ({
      backgroundColor: palette.grey[800],
      color: palette.common.white
    })
  },
  {
    severity: 'info',
    titleKey: 'anms.examples.notifications.info.title',
    descriptionKey: 'anms.examples.notifications.info.description',
    testId: 'notifications-btn-info',
    getColors: (palette) => ({
      backgroundColor: palette.secondary.main,
      color: palette.secondary.contrastText
    })
  },
  {
    severity: 'success',
    titleKey: 'anms.examples.notifications.success.title',
    descriptionKey: 'anms.examples.notifications.success.description',
    testId: 'notifications-btn-success',
    getColors: (palette) => ({
      backgroundColor: palette.success.main,
      color: palette.success.contrastText
    })
  },
  {
    severity: 'warning',
    titleKey: 'anms.examples.notifications.warning.title',
    descriptionKey: 'anms.examples.notifications.warning.description',
    testId: 'notifications-btn-warning',
    getColors: (palette) => ({
      backgroundColor: palette.warning.main,
      color: palette.warning.contrastText
    })
  },
  {
    severity: 'error',
    titleKey: 'anms.examples.notifications.error.title',
    descriptionKey: 'anms.examples.notifications.error.description',
    testId: 'notifications-btn-error',
    getColors: (palette) => ({
      backgroundColor: palette.error.main,
      color: palette.error.contrastText
    })
  }
];

export default function NotificationsPage() {
  const { t } = useTranslation(['examples', 'main']);
  const notifications = useNotifications();
  const theme = useTheme();

  const triggerNotification = (severity: NotificationSeverity) => {
    switch (severity) {
      case 'default':
        notifications.default('Default message');
        break;
      case 'info':
        notifications.info('Info message');
        break;
      case 'success':
        notifications.success('Success message');
        break;
      case 'warning':
        notifications.warn('Warning message');
        break;
      case 'error':
        notifications.error('Error message');
        break;
      default: {
        const exhaustiveCheck: never = severity;
        throw new Error(`Unhandled severity: ${String(exhaustiveCheck)}`);
      }
    }
  };

  return (
    <Box data-testid="notifications-page">
      <Typography
        variant="h4"
        component="h1"
        sx={{ textTransform: 'uppercase', fontWeight: 500, mb: 3 }}
      >
        {t('anms.examples.notifications.title')}
      </Typography>

      <Stack spacing={2.5}>
        {NOTIFICATION_ROWS.map((row) => {
          const colors = row.getColors(theme.palette);
          return (
            <Box
              key={row.severity}
              className={ROUTE_ANIMATIONS_ELEMENTS}
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '180px 1fr' },
                gap: 2,
                alignItems: 'center'
              }}
            >
              <Button
                variant="contained"
                data-testid={row.testId}
                onClick={() => {
                  triggerNotification(row.severity);
                }}
                sx={{
                  backgroundColor: colors.backgroundColor,
                  color: colors.color,
                  '&:hover': {
                    backgroundColor: colors.backgroundColor,
                    filter: 'brightness(0.92)'
                  }
                }}
              >
                {t(row.titleKey)}
              </Button>
              <Typography variant="body1" color="text.secondary">
                {t(row.descriptionKey)}
              </Typography>
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
}

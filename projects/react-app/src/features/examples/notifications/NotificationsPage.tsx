import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

import { ROUTE_ANIMATIONS_ELEMENTS } from '../../../core/animations/animations';
import { RtlBox } from '../../../core/i18n/RtlBox';
import {
  notifyDefault,
  notifyError,
  notifyInfo,
  notifySuccess,
  notifyWarn
} from '../../../core/notifications/notificationsSlice';
import { useAppDispatch } from '../../../core/store/hooks';

export function NotificationsPage() {
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const { t } = useTranslation();

  const items = [
    {
      key: 'default',
      className: 'default',
      titleKey: 'anms.examples.notifications.default.title',
      descriptionKey: 'anms.examples.notifications.default.description',
      onClick: () => dispatch(notifyDefault('Default message')),
      sx: {
        backgroundColor: theme.palette.background.paper,
        color: theme.palette.text.primary,
        '&:hover': {
          backgroundColor: theme.palette.action.hover
        }
      }
    },
    {
      key: 'info',
      className: 'information',
      titleKey: 'anms.examples.notifications.info.title',
      descriptionKey: 'anms.examples.notifications.info.description',
      onClick: () => dispatch(notifyInfo('Info message')),
      sx: {
        backgroundColor: theme.palette.secondary.main,
        color: theme.palette.secondary.contrastText,
        '&:hover': {
          backgroundColor: theme.palette.secondary.dark
        }
      }
    },
    {
      key: 'success',
      className: 'success',
      titleKey: 'anms.examples.notifications.success.title',
      descriptionKey: 'anms.examples.notifications.success.description',
      onClick: () => dispatch(notifySuccess('Success message')),
      sx: {
        backgroundColor: theme.palette.success.main,
        color: theme.palette.success.contrastText,
        '&:hover': {
          backgroundColor: theme.palette.success.dark
        }
      }
    },
    {
      key: 'warning',
      className: 'warning',
      titleKey: 'anms.examples.notifications.warning.title',
      descriptionKey: 'anms.examples.notifications.warning.description',
      onClick: () => dispatch(notifyWarn('Warning message')),
      sx: {
        backgroundColor: theme.palette.warning.main,
        color: theme.palette.warning.contrastText,
        '&:hover': {
          backgroundColor: theme.palette.warning.dark
        }
      }
    },
    {
      key: 'error',
      className: 'error',
      titleKey: 'anms.examples.notifications.error.title',
      descriptionKey: 'anms.examples.notifications.error.description',
      onClick: () => dispatch(notifyError('Error message')),
      sx: {
        backgroundColor: theme.palette.error.main,
        color: theme.palette.error.contrastText,
        '&:hover': {
          backgroundColor: theme.palette.error.dark
        }
      }
    }
  ] as const;

  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      <RtlBox>
        <Typography
          variant="h4"
          component="h1"
          className="main-heading"
          sx={{ textTransform: 'uppercase', fontWeight: 400, mb: 2.5 }}
        >
          {t('anms.examples.notifications.title')}
        </Typography>

        {items.map((item) => (
          <Grid
            container
            key={item.key}
            spacing={2}
            className={`item ${ROUTE_ANIMATIONS_ELEMENTS}`}
            sx={{ my: 1.25, alignItems: 'center' }}
          >
            <Grid size={{ xs: 4, sm: 3 }}>
              <Button
                type="button"
                variant="contained"
                fullWidth
                className={item.className}
                onClick={item.onClick}
                sx={{
                  textTransform: 'none',
                  fontWeight: 500,
                  ...item.sx
                }}
              >
                {t(item.titleKey)}
              </Button>
            </Grid>
            <Grid size={{ xs: 8, sm: 9 }}>
              <Typography component="p" sx={{ m: 0, pl: 1 }}>
                {t(item.descriptionKey)}
              </Typography>
            </Grid>
          </Grid>
        ))}
      </RtlBox>
    </Container>
  );
}

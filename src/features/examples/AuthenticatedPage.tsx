import { Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ROUTE_ANIMATIONS_ELEMENTS } from '../../core/animations/routeAnimations';

export default function AuthenticatedPage() {
  const { t } = useTranslation(['examples', 'main']);

  return (
    <Box data-testid="authenticated-page">
      <Typography
        variant="h4"
        component="h1"
        sx={{ textTransform: 'uppercase', fontWeight: 500, mb: 3 }}
      >
        {t('anms.examples.auth.title')}
      </Typography>
      <Typography
        variant="body1"
        className={ROUTE_ANIMATIONS_ELEMENTS}
        sx={{ mb: 2 }}
      >
        {t('anms.examples.auth.description1')}
      </Typography>
      <Typography
        variant="body1"
        color="text.secondary"
        className={ROUTE_ANIMATIONS_ELEMENTS}
      >
        {t('anms.examples.auth.description2')}
      </Typography>
    </Box>
  );
}

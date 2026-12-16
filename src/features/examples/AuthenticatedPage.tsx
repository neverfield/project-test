import { Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

export default function AuthenticatedPage() {
  const { t } = useTranslation(['examples', 'main']);

  return (
    <Box sx={{ py: 2 }} data-testid="authenticated-page">
      <Typography variant="h5" component="h1" gutterBottom>
        {t('anms.examples.auth.title')}
      </Typography>
      <Typography variant="body1" sx={{ mb: 2 }}>
        {t('anms.examples.auth.description1')}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {t('anms.examples.auth.description2')}
      </Typography>
    </Box>
  );
}

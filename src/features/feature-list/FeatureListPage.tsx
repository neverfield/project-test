import { Container, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

export default function FeatureListPage() {
  const { t } = useTranslation();

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" component="h1" gutterBottom>
        {t('anms.features.title')}
      </Typography>
      <Typography variant="body1" color="text.secondary">
        {t('anms.features.themes.description')}
      </Typography>
    </Container>
  );
}

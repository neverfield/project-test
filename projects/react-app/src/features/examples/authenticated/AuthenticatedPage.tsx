import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

import { ROUTE_ANIMATIONS_ELEMENTS } from '../../../core/animations/animations';
import { RtlBox } from '../../../core/i18n/RtlBox';

export function AuthenticatedPage() {
  const { t } = useTranslation();

  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      <RtlBox>
        <Typography
          variant="h4"
          component="h1"
          className="main-heading"
          sx={{ textTransform: 'uppercase', fontWeight: 400, mb: 2.5 }}
        >
          {t('anms.examples.auth.title')}
        </Typography>
        <Typography
          component="p"
          className={ROUTE_ANIMATIONS_ELEMENTS}
          sx={{ mb: 1.5 }}
        >
          {t('anms.examples.auth.description1')}
        </Typography>
        <Typography component="p" className={ROUTE_ANIMATIONS_ELEMENTS}>
          {t('anms.examples.auth.description2')}
        </Typography>
      </RtlBox>
    </Container>
  );
}

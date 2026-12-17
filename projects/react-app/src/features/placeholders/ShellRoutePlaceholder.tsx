import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { RtlBox } from '../../core/i18n/RtlBox';

export interface ShellRoutePlaceholderProps {
  titleKey: string;
  showChangeThemeAction?: boolean;
}

export function ShellRoutePlaceholder({
  titleKey,
  showChangeThemeAction = false
}: ShellRoutePlaceholderProps) {
  const { t } = useTranslation();

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <RtlBox>
        <Typography variant="h3" component="h1" gutterBottom>
          {t(titleKey)}
        </Typography>
        {showChangeThemeAction ? (
          <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
            <Button
              component={Link}
              to="/feature-list"
              variant="contained"
              color="primary"
            >
              {t('anms.menu.features')}
            </Button>
            <Button
              component={Link}
              to="/examples"
              variant="contained"
              color="secondary"
            >
              {t('anms.menu.examples')}
            </Button>
            <Button
              component={Link}
              to="/settings"
              variant="outlined"
              color="primary"
            >
              {t('anms.about.change-theme')}
            </Button>
          </Stack>
        ) : null}
      </RtlBox>
    </Container>
  );
}

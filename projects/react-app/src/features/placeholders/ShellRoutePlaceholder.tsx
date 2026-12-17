import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

import { RtlBox } from '../../core/i18n/RtlBox';

export interface ShellRoutePlaceholderProps {
  titleKey: string;
}

export function ShellRoutePlaceholder({
  titleKey
}: ShellRoutePlaceholderProps) {
  const { t } = useTranslation();

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <RtlBox>
        <Typography variant="h3" component="h1" gutterBottom>
          {t(titleKey)}
        </Typography>
      </RtlBox>
    </Container>
  );
}

import { Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

export interface ExamplePlaceholderPageProps {
  titleKey: string;
}

export function ExamplePlaceholderPage({
  titleKey
}: ExamplePlaceholderPageProps) {
  const { t } = useTranslation(['examples', 'main']);

  return (
    <Box sx={{ py: 2 }}>
      <Typography variant="h5" component="h1" gutterBottom>
        {t(titleKey)}
      </Typography>
    </Box>
  );
}

import { Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

export function ChildSection() {
  const { t } = useTranslation(['examples', 'main']);

  return (
    <Box
      data-testid="theming-child-box"
      sx={(theme) => ({
        border: '1px solid',
        borderColor: theme.palette.error.main,
        p: 2.5,
        '& > h2': {
          color: theme.palette.error.main
        }
      })}
    >
      <Typography
        variant="h5"
        component="h1"
        data-testid="theming-child-heading"
        sx={{ mb: 1.5 }}
      >
        {t('anms.examples.theming.child.title')}
        <br />
        {t('anms.examples.theming.child.subtitle')}
      </Typography>
      <Typography
        variant="h6"
        component="h2"
        data-testid="theming-child-description"
      >
        {t('anms.examples.theming.child.description')}
      </Typography>
    </Box>
  );
}

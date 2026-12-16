import { Box, Button, Container, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

export default function AboutPage() {
  const { t } = useTranslation();

  return (
    <Container maxWidth="md">
      <Box
        sx={{
          py: 6,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 3
        }}
      >
        <Typography variant="h4" component="h1">
          React Material Starter
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {t('anms.about.contributors.description2')}
        </Typography>
        <Stack
          direction="row"
          spacing={2}
          sx={{ flexWrap: 'wrap', justifyContent: 'center' }}
        >
          <Button
            component={Link}
            to="/feature-list"
            variant="contained"
            color="primary"
          >
            {t('anms.about.get-started')}
          </Button>
          <Button
            component={Link}
            to="/examples"
            variant="contained"
            color="secondary"
          >
            {t('anms.menu.examples')}
          </Button>
          <Button component={Link} to="/settings" variant="outlined">
            {t('anms.about.change-theme')}
          </Button>
        </Stack>
      </Box>
    </Container>
  );
}

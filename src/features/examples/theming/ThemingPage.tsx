import { alpha, Box, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ROUTE_ANIMATIONS_ELEMENTS } from '../../../core/animations/routeAnimations';
import { ChildSection } from './ChildSection';

const PARENT_THEME_SNIPPET = `sx={(theme) => ({
  border: '1px solid',
  borderColor: theme.palette.secondary.main,
  '& > h1': {
    color: theme.palette.secondary.main
  }
})}`;

export default function ThemingPage() {
  const { t } = useTranslation(['examples', 'main']);

  return (
    <Box data-testid="theming-page">
      <Typography
        variant="h4"
        component="h1"
        sx={{ textTransform: 'uppercase', fontWeight: 500, mb: 3 }}
      >
        {t('anms.examples.theming.parent.title')}
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: 4,
          alignItems: 'start'
        }}
      >
        <Stack spacing={2} className={ROUTE_ANIMATIONS_ELEMENTS}>
          <Typography variant="body1" color="text.secondary">
            {t('anms.examples.theming.parent.text1')}{' '}
            <Box
              component="code"
              sx={(theme) => ({
                px: 0.75,
                py: 0.25,
                borderRadius: 0.75,
                bgcolor:
                  theme.palette.mode === 'dark'
                    ? alpha(theme.palette.common.white, 0.08)
                    : alpha(theme.palette.common.black, 0.06)
              })}
            >
              sx
            </Box>{' '}
            {t('anms.examples.theming.parent.text2')}{' '}
            <Box
              component="code"
              sx={(theme) => ({
                px: 0.75,
                py: 0.25,
                borderRadius: 0.75,
                bgcolor:
                  theme.palette.mode === 'dark'
                    ? alpha(theme.palette.common.white, 0.08)
                    : alpha(theme.palette.common.black, 0.06)
              })}
            >
              ThemeProvider
            </Box>{' '}
            {t('anms.examples.theming.parent.text3')}{' '}
            <Box
              component="code"
              sx={(theme) => ({
                px: 0.75,
                py: 0.25,
                borderRadius: 0.75,
                bgcolor:
                  theme.palette.mode === 'dark'
                    ? alpha(theme.palette.common.white, 0.08)
                    : alpha(theme.palette.common.black, 0.06)
              })}
            >
              themes.ts
            </Box>{' '}
            {t('anms.examples.theming.parent.text4')}{' '}
            <strong>{t('anms.examples.theming.parent.text5')}</strong>{' '}
            {t('anms.examples.theming.parent.text6')}
          </Typography>

          <Typography variant="body1" color="text.secondary">
            {t('anms.examples.theming.parent.text7')}{' '}
            <strong>{t('anms.examples.theming.parent.text8')}</strong>{' '}
            {t('anms.examples.theming.parent.text9')}{' '}
            <Box
              component="code"
              sx={(theme) => ({
                px: 0.75,
                py: 0.25,
                borderRadius: 0.75,
                bgcolor:
                  theme.palette.mode === 'dark'
                    ? alpha(theme.palette.common.white, 0.08)
                    : alpha(theme.palette.common.black, 0.06)
              })}
            >
              &gt; (child selectors)
            </Box>{' '}
            {t('anms.examples.theming.parent.text10')}
          </Typography>

          <Box
            component="pre"
            data-testid="theming-code-snippet"
            sx={(theme) => ({
              m: 0,
              p: 2,
              borderRadius: 1,
              overflowX: 'auto',
              fontSize: '0.85rem',
              bgcolor:
                theme.palette.mode === 'dark'
                  ? alpha(theme.palette.common.white, 0.06)
                  : alpha(theme.palette.common.black, 0.04)
            })}
          >
            {PARENT_THEME_SNIPPET}
          </Box>
        </Stack>

        <Box className={ROUTE_ANIMATIONS_ELEMENTS}>
          <Box
            data-testid="theming-parent-box"
            sx={(theme) => ({
              border: '1px solid',
              borderColor: theme.palette.secondary.main,
              p: 2.5,
              '& > h1': {
                color: theme.palette.secondary.main
              }
            })}
          >
            <Typography
              variant="h5"
              component="h1"
              data-testid="theming-parent-heading"
              sx={{ mb: 2 }}
            >
              {t('anms.examples.theming.parent.description')}
            </Typography>
            <ChildSection />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

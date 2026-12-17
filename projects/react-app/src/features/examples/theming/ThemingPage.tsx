import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

import { ROUTE_ANIMATIONS_ELEMENTS } from '../../../core/animations/animations';
import { RtlBox } from '../../../core/i18n/RtlBox';
import { ThemingChild } from './ThemingChild';

const THEME_SCOPING_SNIPPET = `@use '~@angular/material' as mat;

@mixin anms-parent-component-theme($theme) {
  $accent: map-get($theme, accent);

  anms-parent {
    > .container {
      > .row {
        > .col-md-6 {
          > .example {
            border-color: mat.get-color-from-palette($accent);

            > h1 {
              color: mat.get-color-from-palette($accent);
            }
          }
        }
      }
    }
  }
}`;

export function ThemingPage() {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <Container maxWidth="lg" sx={{ pb: 4 }}>
      <RtlBox sx={{ mb: 3 }}>
        <Typography
          variant="h4"
          component="h1"
          className="main-heading"
          sx={{
            textTransform: 'uppercase',
            fontWeight: 400,
            fontSize: '2rem',
            mt: 2
          }}
        >
          {t('anms.examples.theming.parent.title')}
        </Typography>
      </RtlBox>

      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 6 }} className={ROUTE_ANIMATIONS_ELEMENTS}>
          <RtlBox>
            <Typography component="p" sx={{ mb: 1.5 }}>
              {t('anms.examples.theming.parent.text1')} <code>stylesUrls</code>{' '}
              {t('anms.examples.theming.parent.text2')} <code>@Component</code>{' '}
              {t('anms.examples.theming.parent.text3')} <code>styles.scss</code>{' '}
              {t('anms.examples.theming.parent.text4')}{' '}
              <strong>{t('anms.examples.theming.parent.text5')}</strong>{' '}
              {t('anms.examples.theming.parent.text6')}
            </Typography>
            <Typography component="p" sx={{ mb: 2 }}>
              {t('anms.examples.theming.parent.text7')}{' '}
              <strong>{t('anms.examples.theming.parent.text8')}</strong>{' '}
              {t('anms.examples.theming.parent.text9')}{' '}
              <code>&gt; (child selectors)</code>{' '}
              {t('anms.examples.theming.parent.text10')}
            </Typography>
            <Box
              component="pre"
              sx={{
                p: 2,
                overflowX: 'auto',
                borderRadius: 1,
                backgroundColor:
                  theme.palette.mode === 'dark'
                    ? 'rgba(255, 255, 255, 0.06)'
                    : 'rgba(0, 0, 0, 0.04)',
                fontSize: '0.85rem',
                direction: 'ltr',
                textAlign: 'left'
              }}
            >
              {THEME_SCOPING_SNIPPET}
            </Box>
          </RtlBox>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }} className={ROUTE_ANIMATIONS_ELEMENTS}>
          <RtlBox
            className="example"
            sx={{
              border: `3px solid ${theme.palette.secondary.main}`,
              p: 2.5,
              '& > h1': {
                color: theme.palette.secondary.main,
                fontSize: '1.5rem',
                fontWeight: 400,
                mt: 0,
                mb: 2
              }
            }}
          >
            <h1>{t('anms.examples.theming.parent.description')}</h1>
            <ThemingChild />
          </RtlBox>
        </Grid>
      </Grid>
    </Container>
  );
}

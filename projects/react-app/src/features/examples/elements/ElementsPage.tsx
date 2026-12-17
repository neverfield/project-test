import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ROUTE_ANIMATIONS_ELEMENTS } from '../../../core/animations/animations';
import { RtlBox } from '../../../core/i18n/RtlBox';
import { MWC_BUTTON_URL, loadCustomElementModule } from './lazyElementLoader';

type LoadStatus = 'loading' | 'loaded' | 'error';

export function ElementsPage() {
  const { t } = useTranslation();
  const [counter, setCounter] = useState(0);
  const [status, setStatus] = useState<LoadStatus>(() =>
    typeof window !== 'undefined' &&
    typeof window.customElements !== 'undefined' &&
    window.customElements.get('mwc-button')
      ? 'loaded'
      : 'loading'
  );

  useEffect(() => {
    if (status === 'loaded') {
      return;
    }
    let cancelled = false;
    loadCustomElementModule(MWC_BUTTON_URL, 'mwc-button')
      .then(() => {
        if (!cancelled) {
          setStatus('loaded');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStatus('error');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [status]);

  const increment = () => {
    setCounter((prev) => prev + 1);
  };

  const renderElementArea = () => {
    switch (status) {
      case 'loading':
        return <Typography component="span">Loading...</Typography>;
      case 'error':
        return (
          <Typography component="span">Loading of element failed...</Typography>
        );
      case 'loaded':
        return (
          <mwc-button raised="" onClick={increment}>
            Increment
          </mwc-button>
        );
      default: {
        const exhaustiveCheck: never = status;
        throw new Error(`Unhandled element status: ${String(exhaustiveCheck)}`);
      }
    }
  };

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
          {t('anms.examples.elements.title')}
        </Typography>
      </RtlBox>

      <Grid container spacing={4} className={ROUTE_ANIMATIONS_ELEMENTS}>
        <Grid size={{ xs: 12, lg: 6 }}>
          <RtlBox>
            <Box sx={{ mb: 3 }}>{renderElementArea()}</Box>
            <Typography component="p">
              {t('anms.examples.elements.counter')}: {counter}
            </Typography>
          </RtlBox>
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }} className={ROUTE_ANIMATIONS_ELEMENTS}>
          <RtlBox>
            <Typography component="p" sx={{ mb: 1.5 }}>
              {t('anms.examples.elements.text1')} <code>{MWC_BUTTON_URL}</code>{' '}
              {t('anms.examples.elements.text2')}
            </Typography>
            <Typography component="p" sx={{ mb: 1.5 }}>
              {t('anms.examples.elements.text3')} <code>*axLazyElement</code>{' '}
              {t('anms.examples.elements.text4')}{' '}
              <code>@angular-extensions/elements</code>{' '}
              {t('anms.examples.elements.text5')}.
            </Typography>
            <Typography component="p">
              {t('anms.examples.elements.text6')}{' '}
              <Link
                href="https://github.com/angular-extensions/elements"
                rel="noopener noreferrer"
                target="_blank"
              >
                {t('anms.examples.elements.text5')}
              </Link>
              ,{' '}
              <Link
                href="https://angular-extensions.github.io/elements/#/docs/use-cases"
                rel="noopener noreferrer"
                target="_blank"
              >
                {t('anms.examples.elements.text7')}
              </Link>{' '}
              {t('anms.examples.elements.text8')}{' '}
              {t('anms.examples.elements.text9')}{' '}
              <Link
                href="https://angular-extensions.github.io/elements/#/examples"
                rel="noopener noreferrer"
                target="_blank"
              >
                {t('anms.examples.elements.text10')}
              </Link>{' '}
              {t('anms.examples.elements.text11')}{' '}
              <Link
                href="https://angular-extensions.github.io/elements/#/docs"
                rel="noopener noreferrer"
                target="_blank"
              >
                {t('anms.examples.elements.text12')}
              </Link>
              ...
            </Typography>
          </RtlBox>
        </Grid>
      </Grid>
    </Container>
  );
}

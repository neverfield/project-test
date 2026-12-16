import { alpha, Box, Button, Link, Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ROUTE_ANIMATIONS_ELEMENTS } from '../../../core/animations/routeAnimations';
import {
  COUNTER_BUTTON_TAG,
  registerCounterButtonElement,
  type CounterIncrementEvent
} from './counterButtonElement';

registerCounterButtonElement();

export default function ElementsPage() {
  const { t } = useTranslation(['examples', 'main']);
  const theme = useTheme();
  const [counter, setCounter] = useState(0);

  const handleIncrement = (event: CounterIncrementEvent) => {
    const step = event.detail.step;
    setCounter((prev) => prev + step);
  };

  const handleReset = () => {
    setCounter(0);
  };

  return (
    <Box data-testid="elements-page">
      <Typography
        variant="h4"
        component="h1"
        sx={{ textTransform: 'uppercase', fontWeight: 500, mb: 3 }}
      >
        {t('anms.examples.elements.title')}
      </Typography>

      <Box
        className={ROUTE_ANIMATIONS_ELEMENTS}
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' },
          gap: 4,
          alignItems: 'start'
        }}
      >
        <Stack spacing={2.5} sx={{ alignItems: 'flex-start' }}>
          <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
            <anms-counter-button
              data-testid="elements-counter-button"
              label="Increment"
              count={counter}
              accentColor={theme.palette.primary.main}
              onincrement={handleIncrement}
            />
            {counter > 0 ? (
              <Button
                variant="outlined"
                size="small"
                data-testid="elements-reset-button"
                onClick={handleReset}
              >
                {t('anms.examples.form.reset')}
              </Button>
            ) : null}
          </Stack>

          <Typography variant="h6" component="p" data-testid="elements-counter">
            {t('anms.examples.elements.counter')}: {counter}
          </Typography>
        </Stack>

        <Stack spacing={2} className={ROUTE_ANIMATIONS_ELEMENTS}>
          <Typography variant="body1" color="text.secondary">
            {t('anms.examples.elements.text1')}{' '}
            <Box
              component="code"
              sx={(currentTheme) => ({
                px: 0.75,
                py: 0.25,
                borderRadius: 0.75,
                bgcolor:
                  currentTheme.palette.mode === 'dark'
                    ? alpha(currentTheme.palette.common.white, 0.08)
                    : alpha(currentTheme.palette.common.black, 0.06)
              })}
            >
              &lt;{COUNTER_BUTTON_TAG}&gt;
            </Box>{' '}
            {t('anms.examples.elements.text2')}
          </Typography>

          <Typography variant="body1" color="text.secondary">
            {t('anms.examples.elements.text3')}{' '}
            <Box
              component="code"
              sx={(currentTheme) => ({
                px: 0.75,
                py: 0.25,
                borderRadius: 0.75,
                bgcolor:
                  currentTheme.palette.mode === 'dark'
                    ? alpha(currentTheme.palette.common.white, 0.08)
                    : alpha(currentTheme.palette.common.black, 0.06)
              })}
            >
              customElements.define
            </Box>{' '}
            {t('anms.examples.elements.text4')}{' '}
            <Box
              component="code"
              sx={(currentTheme) => ({
                px: 0.75,
                py: 0.25,
                borderRadius: 0.75,
                bgcolor:
                  currentTheme.palette.mode === 'dark'
                    ? alpha(currentTheme.palette.common.white, 0.08)
                    : alpha(currentTheme.palette.common.black, 0.06)
              })}
            >
              React 19
            </Box>{' '}
            {t('anms.examples.elements.text5')}.
          </Typography>

          <Typography variant="body1" color="text.secondary">
            {t('anms.examples.elements.text6')}{' '}
            <Link
              href="https://react.dev/blog/2024/12/05/react-19#support-for-custom-elements"
              rel="noopener noreferrer"
              target="_blank"
            >
              {t('anms.examples.elements.text5')}
            </Link>
            ,{' '}
            <Link
              href="https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements"
              rel="noopener noreferrer"
              target="_blank"
            >
              {t('anms.examples.elements.text7')}
            </Link>{' '}
            {t('anms.examples.elements.text8')}{' '}
            {t('anms.examples.elements.text9')}{' '}
            <Link
              href="https://developer.mozilla.org/en-US/docs/Web/API/Web_components"
              rel="noopener noreferrer"
              target="_blank"
            >
              {t('anms.examples.elements.text10')}
            </Link>{' '}
            {t('anms.examples.elements.text11')}{' '}
            <Link
              href="https://react.dev/reference/react-dom/components#custom-html-elements"
              rel="noopener noreferrer"
              target="_blank"
            >
              {t('anms.examples.elements.text12')}
            </Link>
            ...
          </Typography>
        </Stack>
      </Box>
    </Box>
  );
}

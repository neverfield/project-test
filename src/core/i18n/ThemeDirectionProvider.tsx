import { CacheProvider } from '@emotion/react';
import { CssBaseline } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import { useEffect, useMemo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppSelector } from '../store/hooks';
import { computeRouteAnimationType } from '../animations/routeAnimations';
import {
  selectEffectiveTheme,
  selectElementsAnimations,
  selectPageAnimations,
  selectSettingsLanguage
} from '../settings/settingsSlice';
import { createAppTheme } from '../theme/themes';
import { getDirectionForLanguage, getEmotionCacheForDirection } from './rtl';

export interface ThemeDirectionProviderProps {
  children: ReactNode;
}

export function ThemeDirectionProvider({
  children
}: ThemeDirectionProviderProps) {
  const effectiveTheme = useAppSelector(selectEffectiveTheme);
  const language = useAppSelector(selectSettingsLanguage);
  const pageAnimations = useAppSelector(selectPageAnimations);
  const elementsAnimations = useAppSelector(selectElementsAnimations);
  const routeAnimationType = computeRouteAnimationType(
    pageAnimations,
    elementsAnimations
  );
  const { i18n } = useTranslation();

  const direction = getDirectionForLanguage(language);
  const emotionCache = useMemo(
    () => getEmotionCacheForDirection(direction),
    [direction]
  );
  const theme = useMemo(
    () => createAppTheme(effectiveTheme, direction),
    [effectiveTheme, direction]
  );

  useEffect(() => {
    document.documentElement.dir = direction;
    document.documentElement.lang = language;
  }, [direction, language]);

  useEffect(() => {
    if (i18n.language !== language) {
      void i18n.changeLanguage(language);
    }
  }, [i18n, language]);

  return (
    <CacheProvider value={emotionCache}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <div
          className={`theme-wrapper ${effectiveTheme}`}
          data-theme={effectiveTheme}
          data-route-animations={routeAnimationType}
          data-page-animations={String(pageAnimations)}
          data-elements-animations={String(elementsAnimations)}
          dir={direction}
          style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {children}
        </div>
      </ThemeProvider>
    </CacheProvider>
  );
}

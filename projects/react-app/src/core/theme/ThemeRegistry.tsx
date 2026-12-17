import CssBaseline from '@mui/material/CssBaseline';
import GlobalStyles from '@mui/material/GlobalStyles';
import { ThemeProvider } from '@mui/material/styles';
import { useEffect, useMemo } from 'react';
import type { ReactNode } from 'react';

import {
  selectEffectiveTheme,
  selectSettingsLanguage
} from '../settings/settingsSlice';
import { useAppSelector } from '../store/hooks';
import { buildAppTheme, normalizeEffectiveTheme } from './themes';

export interface ThemeRegistryProps {
  children: ReactNode;
}

export function ThemeRegistry({ children }: ThemeRegistryProps) {
  const rawEffectiveTheme = useAppSelector(selectEffectiveTheme);
  const language = useAppSelector(selectSettingsLanguage);
  const effectiveTheme = normalizeEffectiveTheme(rawEffectiveTheme);

  const theme = useMemo(
    () => buildAppTheme(effectiveTheme, 'ltr'),
    [effectiveTheme]
  );

  useEffect(() => {
    const classList = document.body.classList;
    const existingThemeClasses = Array.from(classList).filter((name) =>
      name.includes('-theme')
    );
    if (existingThemeClasses.length > 0) {
      classList.remove(...existingThemeClasses);
    }
    classList.add(effectiveTheme);
  }, [effectiveTheme]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <GlobalStyles
        styles={{
          code: {
            color: theme.palette.getContrastText(theme.palette.secondary.light),
            backgroundColor: theme.palette.secondary.light
          }
        }}
      />
      <div
        className={`theme-wrapper ${effectiveTheme}`}
        data-theme={effectiveTheme}
      >
        {children}
      </div>
    </ThemeProvider>
  );
}

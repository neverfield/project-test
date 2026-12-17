import { createTheme } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';

export type EffectiveThemeKey =
  'default-theme' | 'light-theme' | 'nature-theme' | 'black-theme';

export const EFFECTIVE_THEME_KEYS: readonly EffectiveThemeKey[] = [
  'default-theme',
  'light-theme',
  'nature-theme',
  'black-theme'
];

export function normalizeEffectiveTheme(theme: string): EffectiveThemeKey {
  const lowered = theme.toLowerCase();
  switch (lowered) {
    case 'default-theme':
      return 'default-theme';
    case 'light-theme':
      return 'light-theme';
    case 'nature-theme':
      return 'nature-theme';
    case 'black-theme':
      return 'black-theme';
    default:
      return 'default-theme';
  }
}

export function buildAppTheme(
  effectiveTheme: string,
  direction: 'ltr' | 'rtl' = 'ltr'
): Theme {
  const key = normalizeEffectiveTheme(effectiveTheme);

  const commonTokens = {
    direction,
    typography: {
      fontFamily: 'Roboto, "Helvetica Neue", sans-serif'
    }
  };

  switch (key) {
    case 'default-theme':
      return createTheme({
        ...commonTokens,
        palette: {
          mode: 'light',
          primary: {
            main: '#283593',
            light: '#7986cb',
            dark: '#1a237e',
            contrastText: '#ffffff'
          },
          secondary: {
            main: '#03a9f4',
            light: '#b3e5fc',
            dark: '#0288d1',
            contrastText: 'rgba(0, 0, 0, 0.87)'
          },
          error: {
            main: '#d81b60',
            contrastText: '#ffffff'
          },
          success: {
            main: '#66bb6a',
            contrastText: 'rgba(0, 0, 0, 0.87)'
          },
          warning: {
            main: '#ffca28',
            contrastText: 'rgba(0, 0, 0, 0.87)'
          },
          background: {
            default: '#fafafa',
            paper: '#ffffff'
          }
        }
      });

    case 'light-theme':
      return createTheme({
        ...commonTokens,
        palette: {
          mode: 'light',
          primary: {
            main: '#eeeeee',
            light: '#9e9e9e',
            dark: '#e0e0e0',
            contrastText: 'rgba(0, 0, 0, 0.87)'
          },
          secondary: {
            main: '#bcaaa4',
            light: '#d7ccc8',
            dark: '#5d4037',
            contrastText: 'rgba(0, 0, 0, 0.87)'
          },
          error: {
            main: '#ffab91',
            contrastText: 'rgba(0, 0, 0, 0.87)'
          },
          success: {
            main: '#66bb6a',
            contrastText: 'rgba(0, 0, 0, 0.87)'
          },
          warning: {
            main: '#ffca28',
            contrastText: 'rgba(0, 0, 0, 0.87)'
          },
          background: {
            default: '#fafafa',
            paper: '#ffffff'
          }
        }
      });

    case 'nature-theme':
      return createTheme({
        ...commonTokens,
        palette: {
          mode: 'light',
          primary: {
            main: '#5d4037',
            light: '#a1887f',
            dark: '#3e2723',
            contrastText: '#ffffff'
          },
          secondary: {
            main: '#9575cd',
            light: '#d1c4e9',
            dark: '#512da8',
            contrastText: '#ffffff'
          },
          error: {
            main: '#e53935',
            contrastText: '#ffffff'
          },
          success: {
            main: '#66bb6a',
            contrastText: 'rgba(0, 0, 0, 0.87)'
          },
          warning: {
            main: '#ffca28',
            contrastText: 'rgba(0, 0, 0, 0.87)'
          },
          background: {
            default: '#fafafa',
            paper: '#ffffff'
          }
        }
      });

    case 'black-theme':
      return createTheme({
        ...commonTokens,
        palette: {
          mode: 'dark',
          primary: {
            main: '#616161',
            light: '#e0e0e0',
            dark: '#212121',
            contrastText: '#ffffff'
          },
          secondary: {
            main: '#78909c',
            light: '#cfd8dc',
            dark: '#455a64',
            contrastText: '#ffffff'
          },
          error: {
            main: '#f44336',
            contrastText: '#ffffff'
          },
          success: {
            main: '#66bb6a',
            contrastText: 'rgba(0, 0, 0, 0.87)'
          },
          warning: {
            main: '#ffca28',
            contrastText: 'rgba(0, 0, 0, 0.87)'
          },
          background: {
            default: '#303030',
            paper: '#424242'
          }
        }
      });

    default: {
      const exhaustiveCheck: never = key;
      throw new Error(`Unhandled theme key: ${String(exhaustiveCheck)}`);
    }
  }
}

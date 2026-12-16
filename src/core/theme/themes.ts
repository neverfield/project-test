import {
  amber,
  blueGrey,
  brown,
  deepOrange,
  deepPurple,
  green,
  grey,
  indigo,
  lightBlue,
  pink,
  red
} from '@mui/material/colors';
import { createTheme, type Direction, type Theme } from '@mui/material/styles';
import type { EffectiveTheme } from '../settings/settingsTypes';

export function createAppTheme(
  effectiveTheme: EffectiveTheme,
  direction: Direction = 'ltr'
): Theme {
  const sharedPalette = {
    success: {
      main: green[400]
    },
    warning: {
      main: amber[400]
    }
  };

  switch (effectiveTheme) {
    case 'default-theme':
      return createTheme({
        direction,
        palette: {
          mode: 'light',
          primary: {
            light: indigo[300],
            main: indigo[800],
            dark: indigo[900]
          },
          secondary: {
            light: lightBlue[200],
            main: lightBlue[500],
            dark: lightBlue[700]
          },
          error: {
            main: pink[600]
          },
          ...sharedPalette
        }
      });

    case 'light-theme':
      return createTheme({
        direction,
        palette: {
          mode: 'light',
          primary: {
            light: grey[500],
            main: grey[200],
            dark: grey[300],
            contrastText: 'rgba(0, 0, 0, 0.87)'
          },
          secondary: {
            main: brown[200]
          },
          error: {
            main: deepOrange[200]
          },
          ...sharedPalette
        }
      });

    case 'black-theme':
      return createTheme({
        direction,
        palette: {
          mode: 'dark',
          primary: {
            light: grey[300],
            main: grey[700],
            dark: grey[900]
          },
          secondary: {
            main: blueGrey[400]
          },
          error: {
            main: red[500]
          },
          ...sharedPalette
        }
      });

    case 'nature-theme':
      return createTheme({
        direction,
        palette: {
          mode: 'light',
          primary: {
            light: brown[300],
            main: brown[700],
            dark: brown[900]
          },
          secondary: {
            main: deepPurple[300]
          },
          error: {
            main: red[600]
          },
          ...sharedPalette
        }
      });

    default: {
      const exhaustiveCheck: never = effectiveTheme;
      throw new Error(`Unhandled theme: ${String(exhaustiveCheck)}`);
    }
  }
}

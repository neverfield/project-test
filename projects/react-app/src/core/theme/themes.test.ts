import { describe, expect, it } from 'vitest';

import {
  EFFECTIVE_THEME_KEYS,
  buildAppTheme,
  normalizeEffectiveTheme
} from './themes';

describe('themes', () => {
  it('builds all 4 Material themes with expected modes and palettes', () => {
    expect(EFFECTIVE_THEME_KEYS).toEqual([
      'default-theme',
      'light-theme',
      'nature-theme',
      'black-theme'
    ]);

    const defaultTheme = buildAppTheme('DEFAULT-THEME');
    expect(defaultTheme.palette.mode).toBe('light');
    expect(defaultTheme.palette.primary.main).toBe('#283593');

    const lightTheme = buildAppTheme('LIGHT-THEME');
    expect(lightTheme.palette.mode).toBe('light');
    expect(lightTheme.palette.primary.main).toBe('#eeeeee');

    const natureTheme = buildAppTheme('NATURE-THEME');
    expect(natureTheme.palette.mode).toBe('light');
    expect(natureTheme.palette.primary.main).toBe('#5d4037');

    const blackTheme = buildAppTheme('BLACK-THEME');
    expect(blackTheme.palette.mode).toBe('dark');
    expect(blackTheme.palette.background.default).toBe('#303030');
  });

  it('normalizes unknown theme names to default-theme', () => {
    expect(normalizeEffectiveTheme('UNKNOWN')).toBe('default-theme');
  });
});

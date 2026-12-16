import { describe, expect, it } from 'vitest';
import type { EffectiveTheme } from '../settings/settingsTypes';
import { createAppTheme } from './themes';

describe('createAppTheme', () => {
  it('creates all 4 themes with expected light/dark modes and primary palettes', () => {
    const defaultTheme = createAppTheme('default-theme');
    const lightTheme = createAppTheme('light-theme');
    const blackTheme = createAppTheme('black-theme');
    const natureTheme = createAppTheme('nature-theme');

    expect(defaultTheme.palette.mode).toBe('light');
    expect(lightTheme.palette.mode).toBe('light');
    expect(blackTheme.palette.mode).toBe('dark');
    expect(natureTheme.palette.mode).toBe('light');

    const distinctPrimaries = new Set([
      defaultTheme.palette.primary.main,
      lightTheme.palette.primary.main,
      blackTheme.palette.primary.main,
      natureTheme.palette.primary.main
    ]);
    expect(distinctPrimaries.size).toBe(4);
  });

  it('applies rtl and ltr direction to created themes', () => {
    const themes: EffectiveTheme[] = [
      'default-theme',
      'light-theme',
      'black-theme',
      'nature-theme'
    ];
    for (const name of themes) {
      expect(createAppTheme(name, 'rtl').direction).toBe('rtl');
      expect(createAppTheme(name, 'ltr').direction).toBe('ltr');
    }
  });
});

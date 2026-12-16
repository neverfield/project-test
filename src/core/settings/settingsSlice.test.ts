import { describe, expect, it } from 'vitest';
import {
  changeAnimationsElements,
  changeAnimationsPage,
  changeAnimationsPageDisabled,
  changeAutoNightMode,
  changeHour,
  changeLanguage,
  changeStickyHeader,
  changeTheme,
  selectAutoNightMode,
  selectEffectiveTheme,
  selectElementsAnimations,
  selectHour,
  selectIsNightHour,
  selectNightTheme,
  selectPageAnimations,
  selectSettingsLanguage,
  selectSettingsStickyHeader,
  selectTheme,
  settingsInitialState,
  settingsReducer
} from './settingsSlice';

describe('settingsSlice', () => {
  it('returns default initial state', () => {
    const state = settingsReducer(undefined, { type: 'unknown' });
    expect(state).toEqual(settingsInitialState);
  });

  it('updates language', () => {
    const state = settingsReducer(undefined, changeLanguage('sk'));
    expect(state.language).toBe('sk');
  });

  it('updates theme', () => {
    const state = settingsReducer(undefined, changeTheme('NATURE-THEME'));
    expect(state.theme).toBe('NATURE-THEME');
  });

  it('updates stickyHeader', () => {
    const state = settingsReducer(undefined, changeStickyHeader(false));
    expect(state.stickyHeader).toBe(false);
  });

  it('updates autoNightMode', () => {
    const state = settingsReducer(undefined, changeAutoNightMode(true));
    expect(state.autoNightMode).toBe(true);
  });

  it('updates pageAnimations', () => {
    const state = settingsReducer(undefined, changeAnimationsPage(false));
    expect(state.pageAnimations).toBe(false);
  });

  it('disables pageAnimations when pageAnimationsDisabled is set', () => {
    const state = settingsReducer(
      undefined,
      changeAnimationsPageDisabled(true)
    );
    expect(state.pageAnimationsDisabled).toBe(true);
    expect(state.pageAnimations).toBe(false);
  });

  it('updates elementsAnimations', () => {
    const state = settingsReducer(undefined, changeAnimationsElements(false));
    expect(state.elementsAnimations).toBe(false);
  });

  it('updates hour', () => {
    const state = settingsReducer(undefined, changeHour(22));
    expect(state.hour).toBe(22);
  });

  describe('auto-night-mode and effective theme selectors', () => {
    it('activates night theme during 21:00–07:00 when autoNightMode is enabled', () => {
      for (const nightHour of [21, 22, 23, 0, 3, 7]) {
        const root = {
          settings: {
            ...settingsInitialState,
            theme: 'LIGHT-THEME' as const,
            autoNightMode: true,
            hour: nightHour
          }
        };
        expect(selectIsNightHour(root)).toBe(true);
        expect(selectEffectiveTheme(root)).toBe('black-theme');
      }
    });

    it('keeps chosen theme during 08:00–20:00 even when autoNightMode is enabled', () => {
      for (const dayHour of [8, 12, 17, 20]) {
        const root = {
          settings: {
            ...settingsInitialState,
            theme: 'NATURE-THEME' as const,
            autoNightMode: true,
            hour: dayHour
          }
        };
        expect(selectIsNightHour(root)).toBe(false);
        expect(selectEffectiveTheme(root)).toBe('nature-theme');
      }
    });

    it('ignores night hours when autoNightMode is disabled', () => {
      const root = {
        settings: {
          ...settingsInitialState,
          theme: 'DEFAULT-THEME' as const,
          autoNightMode: false,
          hour: 23
        }
      };
      expect(selectIsNightHour(root)).toBe(false);
      expect(selectEffectiveTheme(root)).toBe('default-theme');
      expect(selectSettingsLanguage(root)).toBe('en');
      expect(selectSettingsStickyHeader(root)).toBe(true);
      expect(selectTheme(root)).toBe('DEFAULT-THEME');
      expect(selectAutoNightMode(root)).toBe(false);
      expect(selectNightTheme(root)).toBe('BLACK-THEME');
      expect(selectPageAnimations(root)).toBe(true);
      expect(selectElementsAnimations(root)).toBe(true);
      expect(selectHour(root)).toBe(23);
    });
  });
});

import { describe, expect, it, vi } from 'vitest';

import {
  NIGHT_MODE_POLL_INTERVAL_MS,
  isNightHour,
  startAutoNightModePoller
} from './nightMode';
import {
  changeAnimationsElements,
  changeAnimationsPage,
  changeAnimationsPageDisabled,
  changeAutoNightMode,
  changeHour,
  changeLanguage,
  changeStickyHeader,
  changeTheme,
  initialSettingsState,
  selectEffectiveTheme,
  selectIsNightHour,
  settingsReducer
} from './settingsSlice';
import { createAppStore } from '../store/store';

describe('settingsSlice', () => {
  it('returns default state', () => {
    expect(settingsReducer(undefined, { type: 'unknown' })).toEqual(
      initialSettingsState
    );
  });

  it('updates all settings fields accurately', () => {
    let state = settingsReducer(undefined, changeLanguage({ language: 'sk' }));
    expect(state.language).toBe('sk');

    state = settingsReducer(state, changeTheme({ theme: 'NATURE-THEME' }));
    expect(state.theme).toBe('NATURE-THEME');

    state = settingsReducer(
      state,
      changeAutoNightMode({ autoNightMode: true })
    );
    expect(state.autoNightMode).toBe(true);

    state = settingsReducer(state, changeStickyHeader({ stickyHeader: false }));
    expect(state.stickyHeader).toBe(false);

    state = settingsReducer(
      state,
      changeAnimationsPage({ pageAnimations: false })
    );
    expect(state.pageAnimations).toBe(false);

    state = settingsReducer(
      state,
      changeAnimationsElements({ elementsAnimations: false })
    );
    expect(state.elementsAnimations).toBe(false);

    state = settingsReducer(state, changeHour({ hour: 22 }));
    expect(state.hour).toBe(22);

    state = settingsReducer(
      { ...state, pageAnimations: true },
      changeAnimationsPageDisabled({ pageAnimationsDisabled: true })
    );
    expect(state.pageAnimationsDisabled).toBe(true);
    expect(state.pageAnimations).toBe(false);
  });

  it('activates black-theme during 21:00-07:00 when autoNightMode is enabled', () => {
    expect(isNightHour(20)).toBe(false);
    expect(isNightHour(21)).toBe(true);
    expect(isNightHour(0)).toBe(true);
    expect(isNightHour(7)).toBe(true);
    expect(isNightHour(8)).toBe(false);

    const dayState = {
      settings: {
        ...initialSettingsState,
        theme: 'NATURE-THEME',
        autoNightMode: true,
        hour: 14
      }
    };
    expect(selectIsNightHour(dayState)).toBe(false);
    expect(selectEffectiveTheme(dayState)).toBe('nature-theme');

    const nightState = {
      settings: {
        ...initialSettingsState,
        theme: 'NATURE-THEME',
        autoNightMode: true,
        hour: 21
      }
    };
    expect(selectIsNightHour(nightState)).toBe(true);
    expect(selectEffectiveTheme(nightState)).toBe('black-theme');

    const disabledNightState = {
      settings: {
        ...initialSettingsState,
        theme: 'LIGHT-THEME',
        autoNightMode: false,
        hour: 23
      }
    };
    expect(selectIsNightHour(disabledNightState)).toBe(false);
    expect(selectEffectiveTheme(disabledNightState)).toBe('light-theme');
  });

  it('persists and hydrates ANMS-SETTINGS from localStorage', () => {
    const store = createAppStore();
    store.dispatch(changeTheme({ theme: 'BLACK-THEME' }));
    store.dispatch(changeLanguage({ language: 'he' }));

    const raw = window.localStorage.getItem('ANMS-SETTINGS');
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw ?? '{}')).toMatchObject({
      theme: 'BLACK-THEME',
      language: 'he'
    });

    const hydratedStore = createAppStore();
    expect(hydratedStore.getState().settings.theme).toBe('BLACK-THEME');
    expect(hydratedStore.getState().settings.language).toBe('he');
  });

  it('polls hour every 60 seconds and emits changes', () => {
    vi.useFakeTimers();
    let fakeHour = 20;
    const onHourChange = vi.fn();

    const stop = startAutoNightModePoller(onHourChange, {
      getCurrentHour: () => fakeHour,
      initialHour: 20,
      syncImmediately: false
    });

    vi.advanceTimersByTime(NIGHT_MODE_POLL_INTERVAL_MS);
    expect(onHourChange).not.toHaveBeenCalled();

    fakeHour = 21;
    vi.advanceTimersByTime(NIGHT_MODE_POLL_INTERVAL_MS);
    expect(onHourChange).toHaveBeenCalledWith(21);

    stop();
    vi.useRealTimers();
  });
});

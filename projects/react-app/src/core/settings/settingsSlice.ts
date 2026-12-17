import { createSelector, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export const SETTINGS_KEY = 'SETTINGS';
export const NIGHT_MODE_THEME = 'BLACK-THEME';

export type ThemeId =
  'DEFAULT-THEME' | 'LIGHT-THEME' | 'NATURE-THEME' | 'BLACK-THEME';

export interface ThemeOption {
  value: ThemeId;
  labelKey: string;
}

export const THEME_OPTIONS: readonly ThemeOption[] = [
  { value: 'DEFAULT-THEME', labelKey: 'anms.settings.themes.blue' },
  { value: 'LIGHT-THEME', labelKey: 'anms.settings.themes.light' },
  { value: 'NATURE-THEME', labelKey: 'anms.settings.themes.nature' },
  { value: 'BLACK-THEME', labelKey: 'anms.settings.themes.dark' }
];

export interface SettingsState {
  language: string;
  theme: string;
  autoNightMode: boolean;
  nightTheme: string;
  stickyHeader: boolean;
  pageAnimations: boolean;
  pageAnimationsDisabled: boolean;
  elementsAnimations: boolean;
  hour: number;
}

export const initialSettingsState: SettingsState = {
  language: 'en',
  theme: 'DEFAULT-THEME',
  autoNightMode: false,
  nightTheme: NIGHT_MODE_THEME,
  stickyHeader: true,
  pageAnimations: true,
  pageAnimationsDisabled: false,
  elementsAnimations: true,
  hour: 0
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState: initialSettingsState,
  reducers: {
    changeLanguage(state, action: PayloadAction<{ language: string }>) {
      state.language = action.payload.language;
    },
    changeTheme(state, action: PayloadAction<{ theme: string }>) {
      state.theme = action.payload.theme;
    },
    changeAutoNightMode(
      state,
      action: PayloadAction<{ autoNightMode: boolean }>
    ) {
      state.autoNightMode = action.payload.autoNightMode;
    },
    changeStickyHeader(
      state,
      action: PayloadAction<{ stickyHeader: boolean }>
    ) {
      state.stickyHeader = action.payload.stickyHeader;
    },
    changeAnimationsPage(
      state,
      action: PayloadAction<{ pageAnimations: boolean }>
    ) {
      state.pageAnimations = action.payload.pageAnimations;
    },
    changeAnimationsPageDisabled(
      state,
      action: PayloadAction<{ pageAnimationsDisabled: boolean }>
    ) {
      state.pageAnimationsDisabled = action.payload.pageAnimationsDisabled;
      state.pageAnimations = false;
    },
    changeAnimationsElements(
      state,
      action: PayloadAction<{ elementsAnimations: boolean }>
    ) {
      state.elementsAnimations = action.payload.elementsAnimations;
    },
    changeHour(state, action: PayloadAction<{ hour: number }>) {
      state.hour = action.payload.hour;
    }
  }
});

export const {
  changeLanguage,
  changeTheme,
  changeAutoNightMode,
  changeStickyHeader,
  changeAnimationsPage,
  changeAnimationsPageDisabled,
  changeAnimationsElements,
  changeHour
} = settingsSlice.actions;

export const settingsReducer = settingsSlice.reducer;

export const selectSettings = (state: {
  settings: SettingsState;
}): SettingsState => state.settings;

export const selectSettingsStickyHeader = createSelector(
  selectSettings,
  (settings) => settings.stickyHeader
);

export const selectSettingsLanguage = createSelector(
  selectSettings,
  (settings) => settings.language
);

export const selectTheme = createSelector(
  selectSettings,
  (settings) => settings.theme
);

export const selectPageAnimations = createSelector(
  selectSettings,
  (settings) => settings.pageAnimations
);

export const selectPageAnimationsDisabled = createSelector(
  selectSettings,
  (settings) => settings.pageAnimationsDisabled
);

export const selectElementsAnimations = createSelector(
  selectSettings,
  (settings) => settings.elementsAnimations
);

export const selectAutoNightMode = createSelector(
  selectSettings,
  (settings) => settings.autoNightMode
);

export const selectNightTheme = createSelector(
  selectSettings,
  (settings) => settings.nightTheme
);

export const selectHour = createSelector(
  selectSettings,
  (settings) => settings.hour
);

export const selectIsNightHour = createSelector(
  selectAutoNightMode,
  selectHour,
  (autoNightMode, hour) => autoNightMode && (hour >= 21 || hour <= 7)
);

export const selectEffectiveTheme = createSelector(
  selectTheme,
  selectNightTheme,
  selectIsNightHour,
  (theme, nightTheme, isNightHour) =>
    (isNightHour ? nightTheme : theme).toLowerCase()
);

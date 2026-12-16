import {
  createSelector,
  createSlice,
  type PayloadAction
} from '@reduxjs/toolkit';
import {
  NIGHT_MODE_THEME,
  type EffectiveTheme,
  type Language,
  type SettingsState,
  type ThemeName
} from './settingsTypes';

export const SETTINGS_STORAGE_KEY = 'SETTINGS';

export const settingsInitialState: SettingsState = {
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
  initialState: settingsInitialState,
  reducers: {
    changeLanguage(state, action: PayloadAction<Language>) {
      state.language = action.payload;
    },
    changeTheme(state, action: PayloadAction<ThemeName>) {
      state.theme = action.payload;
    },
    changeAutoNightMode(state, action: PayloadAction<boolean>) {
      state.autoNightMode = action.payload;
    },
    changeStickyHeader(state, action: PayloadAction<boolean>) {
      state.stickyHeader = action.payload;
    },
    changeAnimationsPage(state, action: PayloadAction<boolean>) {
      state.pageAnimations = action.payload;
    },
    changeAnimationsPageDisabled(state, action: PayloadAction<boolean>) {
      state.pageAnimationsDisabled = action.payload;
      state.pageAnimations = false;
    },
    changeAnimationsElements(state, action: PayloadAction<boolean>) {
      state.elementsAnimations = action.payload;
    },
    changeHour(state, action: PayloadAction<number>) {
      state.hour = action.payload;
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

export interface SettingsSliceState {
  settings: SettingsState;
}

export const selectSettings = (state: SettingsSliceState): SettingsState =>
  state.settings;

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
  (theme, nightTheme, isNightHour): EffectiveTheme =>
    (isNightHour ? nightTheme : theme).toLowerCase() as EffectiveTheme
);

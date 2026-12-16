import { combineReducers, configureStore } from '@reduxjs/toolkit';
import {
  authInitialState,
  authReducer,
  type AuthState
} from '../auth/authSlice';
import {
  notificationsInitialState,
  notificationsReducer
} from '../notifications/notificationsSlice';
import {
  settingsInitialState,
  settingsReducer
} from '../settings/settingsSlice';
import {
  isAvailableTheme,
  isSupportedLanguage,
  type SettingsState
} from '../settings/settingsTypes';
import { LocalStorageService } from '../local-storage/localStorageService';
import { createPersistenceMiddleware } from './persistenceMiddleware';

export const rootReducer = combineReducers({
  auth: authReducer,
  settings: settingsReducer,
  notifications: notificationsReducer
});

export type RootState = ReturnType<typeof rootReducer>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hydrateAuthState(raw: unknown): AuthState {
  if (!isRecord(raw)) {
    return authInitialState;
  }
  return {
    isAuthenticated:
      typeof raw.isAuthenticated === 'boolean'
        ? raw.isAuthenticated
        : authInitialState.isAuthenticated
  };
}

function hydrateSettingsState(raw: unknown): SettingsState {
  if (!isRecord(raw)) {
    return settingsInitialState;
  }
  return {
    language: isSupportedLanguage(raw.language)
      ? raw.language
      : settingsInitialState.language,
    theme: isAvailableTheme(raw.theme) ? raw.theme : settingsInitialState.theme,
    autoNightMode:
      typeof raw.autoNightMode === 'boolean'
        ? raw.autoNightMode
        : settingsInitialState.autoNightMode,
    nightTheme: isAvailableTheme(raw.nightTheme)
      ? raw.nightTheme
      : settingsInitialState.nightTheme,
    stickyHeader:
      typeof raw.stickyHeader === 'boolean'
        ? raw.stickyHeader
        : settingsInitialState.stickyHeader,
    pageAnimations:
      typeof raw.pageAnimations === 'boolean'
        ? raw.pageAnimations
        : settingsInitialState.pageAnimations,
    pageAnimationsDisabled:
      typeof raw.pageAnimationsDisabled === 'boolean'
        ? raw.pageAnimationsDisabled
        : settingsInitialState.pageAnimationsDisabled,
    elementsAnimations:
      typeof raw.elementsAnimations === 'boolean'
        ? raw.elementsAnimations
        : settingsInitialState.elementsAnimations,
    hour:
      typeof raw.hour === 'number' && raw.hour >= 0 && raw.hour <= 23
        ? raw.hour
        : settingsInitialState.hour
  };
}

export function hydratePreloadedState(
  storage: Storage = window.localStorage
): RootState {
  const persisted = LocalStorageService.loadInitialState(storage);
  return {
    auth: hydrateAuthState(persisted.auth),
    settings: hydrateSettingsState(persisted.settings),
    notifications: notificationsInitialState
  };
}

export interface CreateAppStoreOptions {
  preloadedState?: Partial<RootState>;
  storage?: Storage;
}

export function createAppStore(options: CreateAppStoreOptions = {}) {
  const storage = options.storage ?? window.localStorage;
  const hydrated = hydratePreloadedState(storage);
  const preloadedState: RootState = {
    auth: options.preloadedState?.auth ?? hydrated.auth,
    settings: options.preloadedState?.settings ?? hydrated.settings,
    notifications:
      options.preloadedState?.notifications ?? hydrated.notifications
  };

  const persistenceMiddleware = createPersistenceMiddleware(
    new LocalStorageService(storage)
  );

  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(persistenceMiddleware.middleware)
  });
}

export type AppStore = ReturnType<typeof createAppStore>;
export type AppDispatch = AppStore['dispatch'];

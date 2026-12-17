import {
  combineReducers,
  configureStore,
  createListenerMiddleware,
  isAnyOf
} from '@reduxjs/toolkit';

import {
  AUTH_KEY,
  authLogin,
  authLogout,
  authReducer,
  initialAuthState
} from '../auth/authSlice';
import type { AuthState } from '../auth/authSlice';
import i18n from '../i18n/i18n';
import {
  LocalStorageService,
  localStorageService
} from '../local-storage/localStorageService';
import {
  initialNotificationsState,
  notificationsReducer
} from '../notifications/notificationsSlice';
import type { NotificationsState } from '../notifications/notificationsSlice';
import {
  SETTINGS_KEY,
  changeAnimationsElements,
  changeAnimationsPage,
  changeAnimationsPageDisabled,
  changeAutoNightMode,
  changeLanguage,
  changeStickyHeader,
  changeTheme,
  initialSettingsState,
  settingsReducer
} from '../settings/settingsSlice';
import type { SettingsState } from '../settings/settingsSlice';

const rootReducer = combineReducers({
  auth: authReducer,
  settings: settingsReducer,
  notifications: notificationsReducer
});

export type RootState = ReturnType<typeof rootReducer>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function loadHydratedCoreState(): Partial<RootState> {
  const hydrated = LocalStorageService.loadInitialState();
  const result: Partial<RootState> = {};

  if (isRecord(hydrated.auth)) {
    const authData = hydrated.auth as Partial<AuthState>;
    result.auth = {
      ...initialAuthState,
      ...(typeof authData.isAuthenticated === 'boolean'
        ? { isAuthenticated: authData.isAuthenticated }
        : {})
    };
  }

  if (isRecord(hydrated.settings)) {
    const settingsData = hydrated.settings as Partial<SettingsState>;
    result.settings = {
      ...initialSettingsState,
      ...(typeof settingsData.language === 'string'
        ? { language: settingsData.language }
        : {}),
      ...(typeof settingsData.theme === 'string'
        ? { theme: settingsData.theme }
        : {}),
      ...(typeof settingsData.autoNightMode === 'boolean'
        ? { autoNightMode: settingsData.autoNightMode }
        : {}),
      ...(typeof settingsData.nightTheme === 'string'
        ? { nightTheme: settingsData.nightTheme }
        : {}),
      ...(typeof settingsData.stickyHeader === 'boolean'
        ? { stickyHeader: settingsData.stickyHeader }
        : {}),
      ...(typeof settingsData.pageAnimations === 'boolean'
        ? { pageAnimations: settingsData.pageAnimations }
        : {}),
      ...(typeof settingsData.pageAnimationsDisabled === 'boolean'
        ? { pageAnimationsDisabled: settingsData.pageAnimationsDisabled }
        : {}),
      ...(typeof settingsData.elementsAnimations === 'boolean'
        ? { elementsAnimations: settingsData.elementsAnimations }
        : {}),
      ...(typeof settingsData.hour === 'number'
        ? { hour: settingsData.hour }
        : {})
    };
  }

  return result;
}

function createPersistenceMiddleware() {
  const listenerMiddleware = createListenerMiddleware();

  listenerMiddleware.startListening({
    actionCreator: authLogin,
    effect: () => {
      localStorageService.setItem(AUTH_KEY, { isAuthenticated: true });
    }
  });

  listenerMiddleware.startListening({
    actionCreator: authLogout,
    effect: () => {
      localStorageService.setItem(AUTH_KEY, { isAuthenticated: false });
    }
  });

  listenerMiddleware.startListening({
    matcher: isAnyOf(
      changeAnimationsElements,
      changeAnimationsPage,
      changeAnimationsPageDisabled,
      changeAutoNightMode,
      changeLanguage,
      changeStickyHeader,
      changeTheme
    ),
    effect: (_action, listenerApi) => {
      const state = listenerApi.getState() as RootState;
      localStorageService.setItem(SETTINGS_KEY, state.settings);
    }
  });

  listenerMiddleware.startListening({
    actionCreator: changeLanguage,
    effect: (action) => {
      void i18n.changeLanguage(action.payload.language);
    }
  });

  return listenerMiddleware;
}

export function createAppStore(preloadedState?: {
  auth?: Partial<AuthState>;
  settings?: Partial<SettingsState>;
  notifications?: Partial<NotificationsState>;
}) {
  const hydrated = preloadedState ? {} : loadHydratedCoreState();
  const mergedPreloadedState: RootState = {
    auth: {
      ...initialAuthState,
      ...hydrated.auth,
      ...preloadedState?.auth
    },
    settings: {
      ...initialSettingsState,
      ...hydrated.settings,
      ...preloadedState?.settings
    },
    notifications: {
      ...initialNotificationsState,
      ...preloadedState?.notifications
    }
  };

  const listenerMiddleware = createPersistenceMiddleware();

  const store = configureStore({
    reducer: rootReducer,
    preloadedState: mergedPreloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(listenerMiddleware.middleware)
  });

  void i18n.changeLanguage(mergedPreloadedState.settings.language);

  return store;
}

export type AppStore = ReturnType<typeof createAppStore>;
export type AppDispatch = AppStore['dispatch'];

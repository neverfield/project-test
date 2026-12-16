import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import {
  AUTH_STORAGE_KEY,
  authLogin,
  authLogout,
  type AuthSliceState
} from '../auth/authSlice';
import {
  SETTINGS_STORAGE_KEY,
  changeAnimationsElements,
  changeAnimationsPage,
  changeAnimationsPageDisabled,
  changeAutoNightMode,
  changeLanguage,
  changeStickyHeader,
  changeTheme,
  type SettingsSliceState
} from '../settings/settingsSlice';
import { LocalStorageService } from '../local-storage/localStorageService';

type PersistedRootState = AuthSliceState & SettingsSliceState;

export function createPersistenceMiddleware(
  storage: LocalStorageService = new LocalStorageService()
) {
  const listenerMiddleware = createListenerMiddleware();

  listenerMiddleware.startListening({
    matcher: isAnyOf(authLogin, authLogout),
    effect: (_action, listenerApi) => {
      const state = listenerApi.getState() as PersistedRootState;
      storage.setItem(AUTH_STORAGE_KEY, state.auth);
    }
  });

  listenerMiddleware.startListening({
    matcher: isAnyOf(
      changeLanguage,
      changeTheme,
      changeAutoNightMode,
      changeStickyHeader,
      changeAnimationsPage,
      changeAnimationsPageDisabled,
      changeAnimationsElements
    ),
    effect: (_action, listenerApi) => {
      const state = listenerApi.getState() as PersistedRootState;
      storage.setItem(SETTINGS_STORAGE_KEY, state.settings);
    }
  });

  return listenerMiddleware;
}

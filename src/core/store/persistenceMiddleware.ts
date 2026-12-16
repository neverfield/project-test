import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import {
  BOOKS_STORAGE_KEY,
  booksDeleteOne,
  booksUpsertOne,
  type BooksSliceRootState
} from '../../features/examples/crud/booksSlice';
import {
  FORM_STORAGE_KEY,
  formReset,
  formUpdate,
  type FormSliceRootState
} from '../../features/examples/form/formSlice';
import {
  TODOS_STORAGE_KEY,
  todosAdd,
  todosFilter,
  todosRemoveDone,
  todosToggle,
  type TodosSliceRootState
} from '../../features/examples/todos/todosSlice';
import {
  AUTH_STORAGE_KEY,
  authLogin,
  authLogout,
  type AuthSliceState
} from '../auth/authSlice';
import { LocalStorageService } from '../local-storage/localStorageService';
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

type PersistedRootState = AuthSliceState &
  SettingsSliceState &
  TodosSliceRootState &
  BooksSliceRootState &
  FormSliceRootState;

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

  listenerMiddleware.startListening({
    matcher: isAnyOf(todosAdd, todosToggle, todosRemoveDone, todosFilter),
    effect: (_action, listenerApi) => {
      const state = listenerApi.getState() as PersistedRootState;
      storage.setItem(TODOS_STORAGE_KEY, state.examples.todos);
    }
  });

  listenerMiddleware.startListening({
    matcher: isAnyOf(booksUpsertOne, booksDeleteOne),
    effect: (_action, listenerApi) => {
      const state = listenerApi.getState() as PersistedRootState;
      storage.setItem(BOOKS_STORAGE_KEY, state.examples.books);
    }
  });

  listenerMiddleware.startListening({
    matcher: isAnyOf(formUpdate, formReset),
    effect: (_action, listenerApi) => {
      const state = listenerApi.getState() as PersistedRootState;
      storage.setItem(FORM_STORAGE_KEY, state.examples.form);
    }
  });

  return listenerMiddleware;
}

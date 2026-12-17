import {
  combineReducers,
  configureStore,
  createListenerMiddleware,
  isAnyOf
} from '@reduxjs/toolkit';

import {
  TODOS_KEY,
  addTodo,
  createInitialTodosState,
  filterTodos,
  removeDoneTodos,
  todosReducer,
  toggleTodo
} from '../../features/examples/todos/todosSlice';
import type {
  Todo,
  TodosFilter,
  TodosState
} from '../../features/examples/todos/todosSlice';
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

const examplesReducer = combineReducers({
  todos: todosReducer
});

const rootReducer = combineReducers({
  auth: authReducer,
  settings: settingsReducer,
  notifications: notificationsReducer,
  examples: examplesReducer
});

export type RootState = ReturnType<typeof rootReducer>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isTodosFilter(value: unknown): value is TodosFilter {
  return value === 'ALL' || value === 'DONE' || value === 'ACTIVE';
}

function isTodo(value: unknown): value is Todo {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.done === 'boolean'
  );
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

  if (isRecord(hydrated.examples) && isRecord(hydrated.examples.todos)) {
    const todosData = hydrated.examples.todos;
    const defaults = createInitialTodosState();
    const items = Array.isArray(todosData.items)
      ? todosData.items.filter(isTodo)
      : defaults.items;
    const filter = isTodosFilter(todosData.filter)
      ? todosData.filter
      : defaults.filter;
    result.examples = {
      todos: {
        items,
        filter
      }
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
    matcher: isAnyOf(addTodo, toggleTodo, removeDoneTodos, filterTodos),
    effect: (_action, listenerApi) => {
      const state = listenerApi.getState() as RootState;
      localStorageService.setItem(TODOS_KEY, state.examples.todos);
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
  examples?: {
    todos?: Partial<TodosState>;
  };
}) {
  const hydrated = preloadedState ? {} : loadHydratedCoreState();
  const defaultTodos = createInitialTodosState();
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
    },
    examples: {
      todos: {
        ...defaultTodos,
        ...hydrated.examples?.todos,
        ...preloadedState?.examples?.todos
      }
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

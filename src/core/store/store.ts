import { combineReducers, configureStore } from '@reduxjs/toolkit';
import {
  examplesReducer,
  type ExamplesState
} from '../../features/examples/examplesReducer';
import {
  createStockMarketMiddleware,
  DEFAULT_STOCK_DEBOUNCE_MS
} from '../../features/examples/stock-market/stockMarketMiddleware';
import type { StockMarketService } from '../../features/examples/stock-market/stockMarketService';
import {
  stockMarketInitialState,
  type StockMarketState
} from '../../features/examples/stock-market/stockMarketSlice';
import {
  isTodosFilter,
  todosInitialState,
  type Todo,
  type TodosState
} from '../../features/examples/todos/todosSlice';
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
  notifications: notificationsReducer,
  examples: examplesReducer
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

function isTodoItem(value: unknown): value is Todo {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.done === 'boolean'
  );
}

function hydrateTodosState(raw: unknown): TodosState {
  if (!isRecord(raw)) {
    return todosInitialState;
  }

  const items = Array.isArray(raw.items)
    ? raw.items.filter(isTodoItem)
    : todosInitialState.items;
  const filter = isTodosFilter(raw.filter)
    ? raw.filter
    : todosInitialState.filter;

  return { items, filter };
}

function hydrateStockMarketState(raw: unknown): StockMarketState {
  if (!isRecord(raw) || typeof raw.symbol !== 'string') {
    return stockMarketInitialState;
  }
  return {
    symbol: raw.symbol,
    loading: false
  };
}

function hydrateExamplesState(raw: unknown): ExamplesState {
  if (!isRecord(raw)) {
    return {
      todos: todosInitialState,
      stocks: stockMarketInitialState
    };
  }
  return {
    todos: hydrateTodosState(raw.todos),
    stocks: hydrateStockMarketState(raw.stocks)
  };
}

export function hydratePreloadedState(
  storage: Storage = window.localStorage
): RootState {
  const persisted = LocalStorageService.loadInitialState(storage);
  return {
    auth: hydrateAuthState(persisted.auth),
    settings: hydrateSettingsState(persisted.settings),
    notifications: notificationsInitialState,
    examples: hydrateExamplesState(persisted.examples)
  };
}

export interface CreateAppStoreOptions {
  preloadedState?: Partial<RootState>;
  storage?: Storage;
  stockMarketService?: StockMarketService;
  stockMarketDebounceMs?: number;
}

export function createAppStore(options: CreateAppStoreOptions = {}) {
  const storage = options.storage ?? window.localStorage;
  const hydrated = hydratePreloadedState(storage);
  const preloadedState: RootState = {
    auth: options.preloadedState?.auth ?? hydrated.auth,
    settings: options.preloadedState?.settings ?? hydrated.settings,
    notifications:
      options.preloadedState?.notifications ?? hydrated.notifications,
    examples: options.preloadedState?.examples ?? hydrated.examples
  };

  const localStorageService = new LocalStorageService(storage);
  const persistenceMiddleware =
    createPersistenceMiddleware(localStorageService);
  const stockMarketMiddleware = createStockMarketMiddleware({
    storage: localStorageService,
    service: options.stockMarketService,
    debounceMs: options.stockMarketDebounceMs ?? DEFAULT_STOCK_DEBOUNCE_MS
  });

  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(
        persistenceMiddleware.middleware,
        stockMarketMiddleware.middleware
      )
  });
}

export type AppStore = ReturnType<typeof createAppStore>;
export type AppDispatch = AppStore['dispatch'];

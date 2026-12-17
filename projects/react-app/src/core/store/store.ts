import {
  combineReducers,
  configureStore,
  createListenerMiddleware,
  isAnyOf
} from '@reduxjs/toolkit';

import {
  BOOKS_KEY,
  booksReducer,
  createInitialBooksState,
  deleteBook,
  upsertBook
} from '../../features/examples/crud/booksSlice';
import type { Book, BooksState } from '../../features/examples/crud/booksSlice';
import {
  FORM_KEY,
  createEmptyFormData,
  formReducer,
  initialFormState,
  updateForm
} from '../../features/examples/form/formSlice';
import type {
  ExampleFormData,
  FormState
} from '../../features/examples/form/formSlice';
import { retrieveStockData } from '../../features/examples/stock-market/stockMarketService';
import {
  STOCK_MARKET_KEY,
  initialStockMarketState,
  retrieveStock,
  retrieveStockError,
  retrieveStockSuccess,
  stockMarketReducer
} from '../../features/examples/stock-market/stockMarketSlice';
import type { StockMarketState } from '../../features/examples/stock-market/stockMarketSlice';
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
  todos: todosReducer,
  stocks: stockMarketReducer,
  books: booksReducer,
  form: formReducer
});

const rootReducer = combineReducers({
  auth: authReducer,
  settings: settingsReducer,
  notifications: notificationsReducer,
  examples: examplesReducer
});

export type RootState = ReturnType<typeof rootReducer>;

interface HydratedExamplesPartial {
  todos?: TodosState;
  stocks?: StockMarketState;
  books?: BooksState;
  form?: FormState;
}

export interface HydratedCoreState {
  auth?: AuthState;
  settings?: SettingsState;
  examples?: HydratedExamplesPartial;
}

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

function isBook(value: unknown): value is Book {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.author === 'string' &&
    typeof value.description === 'string'
  );
}

function hydrateBooksState(raw: Record<string, unknown>): BooksState | null {
  if (!Array.isArray(raw.ids) || !isRecord(raw.entities)) {
    return null;
  }
  const entities: Record<string, Book> = {};
  const ids: string[] = [];
  for (const rawId of raw.ids) {
    if (typeof rawId !== 'string') {
      continue;
    }
    const candidate = raw.entities[rawId];
    if (isBook(candidate)) {
      ids.push(rawId);
      entities[rawId] = candidate;
    }
  }
  return { ids, entities };
}

function hydrateFormData(raw: Record<string, unknown>): ExampleFormData {
  const defaults = createEmptyFormData();
  return {
    autosave:
      typeof raw.autosave === 'boolean' ? raw.autosave : defaults.autosave,
    username:
      typeof raw.username === 'string' ? raw.username : defaults.username,
    password:
      typeof raw.password === 'string' ? raw.password : defaults.password,
    email: typeof raw.email === 'string' ? raw.email : defaults.email,
    description:
      typeof raw.description === 'string'
        ? raw.description
        : defaults.description,
    requestGift:
      typeof raw.requestGift === 'boolean'
        ? raw.requestGift
        : defaults.requestGift,
    birthday:
      typeof raw.birthday === 'string' ? raw.birthday : defaults.birthday,
    rating: typeof raw.rating === 'number' ? raw.rating : defaults.rating
  };
}

export function loadHydratedCoreState(): HydratedCoreState {
  const hydrated = LocalStorageService.loadInitialState();
  const result: HydratedCoreState = {};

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

  if (isRecord(hydrated.examples)) {
    const examplesPartial: HydratedExamplesPartial = {};

    if (isRecord(hydrated.examples.todos)) {
      const todosData = hydrated.examples.todos;
      const defaults = createInitialTodosState();
      const items = Array.isArray(todosData.items)
        ? todosData.items.filter(isTodo)
        : defaults.items;
      const filter = isTodosFilter(todosData.filter)
        ? todosData.filter
        : defaults.filter;
      examplesPartial.todos = {
        items,
        filter
      };
    }

    if (isRecord(hydrated.examples.stocks)) {
      const stocksData = hydrated.examples.stocks;
      if (typeof stocksData.symbol === 'string') {
        examplesPartial.stocks = {
          ...initialStockMarketState,
          symbol: stocksData.symbol
        };
      }
    }

    if (isRecord(hydrated.examples.books)) {
      const hydratedBooks = hydrateBooksState(hydrated.examples.books);
      if (hydratedBooks) {
        examplesPartial.books = hydratedBooks;
      }
    }

    if (
      isRecord(hydrated.examples.form) &&
      isRecord(hydrated.examples.form.form)
    ) {
      examplesPartial.form = {
        form: hydrateFormData(hydrated.examples.form.form)
      };
    }

    if (Object.keys(examplesPartial).length > 0) {
      result.examples = examplesPartial;
    }
  }

  return result;
}

export interface CreateAppStoreOptions {
  stockMarketDebounceMs?: number;
}

function createPersistenceMiddleware(options?: CreateAppStoreOptions) {
  const listenerMiddleware = createListenerMiddleware();
  const stockMarketDebounceMs = options?.stockMarketDebounceMs ?? 500;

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
    actionCreator: retrieveStock,
    effect: async (action, listenerApi) => {
      localStorageService.setItem(STOCK_MARKET_KEY, {
        symbol: action.payload.symbol
      });
      listenerApi.cancelActiveListeners();
      if (stockMarketDebounceMs > 0) {
        await listenerApi.delay(stockMarketDebounceMs);
      }
      try {
        const stock = retrieveStockData(action.payload.symbol);
        listenerApi.dispatch(retrieveStockSuccess({ stock }));
      } catch (error) {
        listenerApi.dispatch(
          retrieveStockError({
            error: error instanceof Error ? error.message : String(error)
          })
        );
      }
    }
  });

  listenerMiddleware.startListening({
    matcher: isAnyOf(upsertBook, deleteBook),
    effect: (_action, listenerApi) => {
      const state = listenerApi.getState() as RootState;
      localStorageService.setItem(BOOKS_KEY, state.examples.books);
    }
  });

  listenerMiddleware.startListening({
    actionCreator: updateForm,
    effect: (_action, listenerApi) => {
      const state = listenerApi.getState() as RootState;
      localStorageService.setItem(FORM_KEY, state.examples.form);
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

export function createAppStore(
  preloadedState?: {
    auth?: Partial<AuthState>;
    settings?: Partial<SettingsState>;
    notifications?: Partial<NotificationsState>;
    examples?: {
      todos?: Partial<TodosState>;
      stocks?: Partial<StockMarketState>;
      books?: Partial<BooksState>;
      form?: Partial<FormState>;
    };
  },
  options?: CreateAppStoreOptions
) {
  const hydrated = preloadedState ? {} : loadHydratedCoreState();
  const defaultTodos = createInitialTodosState();
  const defaultBooks = createInitialBooksState();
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
      },
      stocks: {
        ...initialStockMarketState,
        ...hydrated.examples?.stocks,
        ...preloadedState?.examples?.stocks
      },
      books: {
        ...defaultBooks,
        ...hydrated.examples?.books,
        ...preloadedState?.examples?.books
      },
      form: {
        ...initialFormState,
        ...hydrated.examples?.form,
        ...preloadedState?.examples?.form
      }
    }
  };

  const listenerMiddleware = createPersistenceMiddleware(options);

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

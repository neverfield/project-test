import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { authLogin, authLogout } from '../auth/authSlice';
import {
  changeAutoNightMode,
  changeHour,
  changeLanguage,
  changeStickyHeader,
  changeTheme
} from '../settings/settingsSlice';
import { createAppStore } from './store';

describe('Redux store localStorage hydration and persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it('persists ANMS-AUTH on login and logout and rehydrates on next store boot', () => {
    const store1 = createAppStore();
    expect(store1.getState().auth.isAuthenticated).toBe(false);

    store1.dispatch(authLogin());
    expect(window.localStorage.getItem('ANMS-AUTH')).toBe(
      JSON.stringify({ isAuthenticated: true })
    );

    const store2 = createAppStore();
    expect(store2.getState().auth.isAuthenticated).toBe(true);

    store2.dispatch(authLogout());
    expect(window.localStorage.getItem('ANMS-AUTH')).toBe(
      JSON.stringify({ isAuthenticated: false })
    );
  });

  it('persists ANMS-SETTINGS across settings changes and rehydrates cleanly', () => {
    const store1 = createAppStore();
    store1.dispatch(changeTheme('NATURE-THEME'));
    store1.dispatch(changeLanguage('he'));
    store1.dispatch(changeStickyHeader(false));
    store1.dispatch(changeAutoNightMode(true));

    const persistedRaw = window.localStorage.getItem('ANMS-SETTINGS');
    expect(persistedRaw).not.toBeNull();
    const persisted = JSON.parse(persistedRaw ?? '{}') as Record<
      string,
      unknown
    >;
    expect(persisted.theme).toBe('NATURE-THEME');
    expect(persisted.language).toBe('he');
    expect(persisted.stickyHeader).toBe(false);
    expect(persisted.autoNightMode).toBe(true);

    const store2 = createAppStore();
    expect(store2.getState().settings.theme).toBe('NATURE-THEME');
    expect(store2.getState().settings.language).toBe('he');
    expect(store2.getState().settings.stickyHeader).toBe(false);
    expect(store2.getState().settings.autoNightMode).toBe(true);
  });

  it('does not write ANMS-SETTINGS on hourly timer tick', () => {
    const store = createAppStore();
    store.dispatch(changeHour(22));
    expect(window.localStorage.getItem('ANMS-SETTINGS')).toBeNull();
  });

  it('falls back to defaults when persisted localStorage contains invalid values', () => {
    window.localStorage.setItem(
      'ANMS-SETTINGS',
      JSON.stringify({
        language: 'invalid-lang',
        theme: 'NONEXISTENT-THEME',
        stickyHeader: 'yes'
      })
    );
    window.localStorage.setItem(
      'ANMS-AUTH',
      JSON.stringify({ isAuthenticated: 'nope' })
    );
    window.localStorage.setItem(
      'ANMS-EXAMPLES.TODOS',
      JSON.stringify({ items: 'bad', filter: 'INVALID' })
    );
    window.localStorage.setItem(
      'ANMS-EXAMPLES.STOCKS',
      JSON.stringify({ symbol: 42 })
    );

    const store = createAppStore();
    expect(store.getState().settings.language).toBe('en');
    expect(store.getState().settings.theme).toBe('DEFAULT-THEME');
    expect(store.getState().settings.stickyHeader).toBe(true);
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().examples.todos.items).toHaveLength(3);
    expect(store.getState().examples.todos.filter).toBe('ALL');
    expect(store.getState().examples.stocks.symbol).toBe('GOOGL');
  });

  it('rehydrates ANMS-EXAMPLES.TODOS and ANMS-EXAMPLES.STOCKS from localStorage', () => {
    window.localStorage.setItem(
      'ANMS-EXAMPLES.TODOS',
      JSON.stringify({
        items: [{ id: 't1', name: 'Persisted task', done: false }],
        filter: 'ACTIVE'
      })
    );
    window.localStorage.setItem(
      'ANMS-EXAMPLES.STOCKS',
      JSON.stringify({ symbol: 'AAPL' })
    );

    const store = createAppStore();
    expect(store.getState().examples.todos).toEqual({
      items: [{ id: 't1', name: 'Persisted task', done: false }],
      filter: 'ACTIVE'
    });
    expect(store.getState().examples.stocks).toEqual({
      symbol: 'AAPL',
      loading: false
    });
  });
});

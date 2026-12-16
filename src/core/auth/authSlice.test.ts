import { describe, expect, it } from 'vitest';
import {
  authInitialState,
  authLogin,
  authLogout,
  authReducer,
  selectAuth,
  selectIsAuthenticated
} from './authSlice';

describe('authSlice', () => {
  it('returns default unauthenticated state', () => {
    const state = authReducer(undefined, { type: 'unknown' });
    expect(state).toEqual(authInitialState);
    expect(state.isAuthenticated).toBe(false);
  });

  it('sets isAuthenticated to true on authLogin', () => {
    const state = authReducer(authInitialState, authLogin());
    expect(state.isAuthenticated).toBe(true);
  });

  it('sets isAuthenticated to false on authLogout', () => {
    const loggedIn = { isAuthenticated: true };
    const state = authReducer(loggedIn, authLogout());
    expect(state.isAuthenticated).toBe(false);
  });

  it('selects auth state and authentication flag', () => {
    const root = { auth: { isAuthenticated: true } };
    expect(selectAuth(root)).toEqual({ isAuthenticated: true });
    expect(selectIsAuthenticated(root)).toBe(true);
  });
});

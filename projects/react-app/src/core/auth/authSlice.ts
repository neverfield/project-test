import { createSlice } from '@reduxjs/toolkit';

export const AUTH_KEY = 'AUTH';

export interface AuthState {
  isAuthenticated: boolean;
}

export const initialAuthState: AuthState = {
  isAuthenticated: false
};

const authSlice = createSlice({
  name: 'auth',
  initialState: initialAuthState,
  reducers: {
    authLogin(state) {
      state.isAuthenticated = true;
    },
    authLogout(state) {
      state.isAuthenticated = false;
    }
  }
});

export const { authLogin, authLogout } = authSlice.actions;
export const authReducer = authSlice.reducer;

export const selectAuth = (state: { auth: AuthState }): AuthState => state.auth;
export const selectIsAuthenticated = (state: { auth: AuthState }): boolean =>
  state.auth.isAuthenticated;

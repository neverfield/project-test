import { createSlice } from '@reduxjs/toolkit';

export const AUTH_STORAGE_KEY = 'AUTH';

export interface AuthState {
  isAuthenticated: boolean;
}

export const authInitialState: AuthState = {
  isAuthenticated: false
};

const authSlice = createSlice({
  name: 'auth',
  initialState: authInitialState,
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

export interface AuthSliceState {
  auth: AuthState;
}

export const selectAuth = (state: AuthSliceState): AuthState => state.auth;
export const selectIsAuthenticated = (state: AuthSliceState): boolean =>
  state.auth.isAuthenticated;

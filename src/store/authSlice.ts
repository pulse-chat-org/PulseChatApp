import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { SessionUser } from '../types/form';
import type { UserProfileResponse } from '../types/response';
import { AUTH_STATUS, LOGOUT_REASON } from '../constants/auth';

export type AuthStatus = (typeof AUTH_STATUS)[keyof typeof AUTH_STATUS];
export type LogoutReason =
  | (typeof LOGOUT_REASON)[keyof typeof LOGOUT_REASON]
  | null;

type AuthState = {
  status: AuthStatus;
  user: SessionUser | null;
  profile: UserProfileResponse | null;
  logoutReason: LogoutReason;
};

const initialState: AuthState = {
  status: AUTH_STATUS.HYDRATING,
  user: null,
  profile: null,
  logoutReason: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    authenticated(state, action: PayloadAction<SessionUser>) {
      state.status = AUTH_STATUS.AUTHENTICATED;
      state.user = action.payload;
      state.logoutReason = null;
    },
    profileLoaded(state, action: PayloadAction<UserProfileResponse>) {
      state.profile = action.payload;
    },
    guestSession(state, action: PayloadAction<LogoutReason>) {
      state.status = AUTH_STATUS.GUEST;
      state.user = null;
      state.profile = null;
      state.logoutReason = action.payload;
    },
  },
});

export const { authenticated, profileLoaded, guestSession } = authSlice.actions;
export default authSlice.reducer;

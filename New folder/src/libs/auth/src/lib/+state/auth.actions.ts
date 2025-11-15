import { createAction, props } from '@ngrx/store';
import {
  AuthEntity,
  AzureLoginPayload,
  LoginPayload,
  UserData,
  UserInfo,
} from './auth.models';

export const initAuth = createAction('[Auth Page] Init');

export const loadAuthSuccess = createAction(
  '[Auth/API] Load Auth Success',
  props<{ auth: AuthEntity[] }>()
);

export const loadAuthFailure = createAction(
  '[Auth/API] Load Auth Failure',
  props<{ error: any }>()
);

export const login = createAction(
  '[Auth/API] Login to TZ_UM',
  props<{ loginData: LoginPayload }>()
);

export const loginSuccess = createAction(
  '[Auth/API] Login Auth Success',
  props<{ authData: any }>()
);

export const loginFailure = createAction(
  '[Auth/API] Login Auth Failure',
  props<{ error: any }>()
);
export const azureLogin = createAction(
  '[Auth/API] Azure Login to TFRS',
  props<{ loginData: AzureLoginPayload }>()
);

export const logout = createAction('[Auth] Logout');

export const logoutSuccess = createAction('[Auth] Logout Success');

export const logoutFailure = createAction(
  '[Auth] Logout Failure',
  props<{ error: any }>()
);

export const setUserInfo = createAction(
  '[Auth/API] Store UserInfo ',
  props<{ userInfo: UserInfo }>()
);

export const setBrowserToken = createAction(
  '[Auth/API] Store Browser Token ',
  props<{ browserToken: string }>()
);

export const setCurrentRole = createAction(
  '[Auth/API] Store Current Role ',
  props<{ currentRole: string }>()
);
export const setClientName = createAction(
  '[Auth/API] Store Client Name ',
  props<{ clientName: string }>()
);

export const setLastLoginDateTime = createAction(
  '[Auth] Last Login Date and Time',
  props<{ lastLoginTime: string }>()
);

export const resetSession = createAction('[Auth] Reset Session');

export const resetSessionSuccess = createAction('[Auth] Reset Session Success');

export const resetSessionFailure = createAction(
  '[Auth] Reset Session Failure',
  props<{ error: any }>()
);

export const updateUserData = createAction(
  '[Auth]  Update Mobile No. Success',
  props<{ userData: UserData }>()
);

export const initActionData = createAction('[Auth]  InIt Action Data');

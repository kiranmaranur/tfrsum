import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action, MetaReducer, ActionReducer } from '@ngrx/store';
import * as AuthActions from './auth.actions';
import { AuthEntity, serachResponse, UserData, UserInfo, ViewMessageResponse } from './auth.models';

export const AUTH_FEATURE_KEY = 'auth';

export interface AuthState extends EntityState<AuthEntity> {
  selectedId?: string | number; // which Auth record has been selected
  loading: boolean; // has the Auth list been loading
  error?: string | null; // last known error (if any)
  userInfo: UserInfo | null;
    msg:ViewMessageResponse|null;
    serachList: serachResponse|null;
  userData: UserData | null;
  isAuthenticated: boolean;
  lastLoginDateTime: string | null;
  browserToken: string | null;
  currentRole: string | null;
  clientName:string | null;
}
export interface AuthPartialState {
  readonly [AUTH_FEATURE_KEY]: AuthState;
}
export const authAdapter: EntityAdapter<AuthEntity> =
  createEntityAdapter<AuthEntity>();

export const initialAuthState: AuthState = authAdapter.getInitialState({
  loading: false,
  userInfo: null,
  msg:null,
  serachList:null,
  userData: null,
  isAuthenticated: false,
  lastLoginDateTime: null,
  currentRole: null,
  browserToken: null,
  actionList:null,
  clientName:null
});

export const authReducer = createReducer(
  initialAuthState,
  on(AuthActions.initAuth, (state) => ({
    ...state,
    loading: false,
    error: null,
    userInfo: null,
    userData: null,
    isAuthenticated: false,
    lastLoginDateTime: null,
    currentRole: null,
    browserToken: null,

  })),
  on(AuthActions.loadAuthSuccess, (state, { auth }) =>
    authAdapter.setAll(auth, { ...state, loading: false })
  ),
  on(AuthActions.loadAuthFailure, (state, { error }) => ({ ...state, error })),
  on(AuthActions.login, (state) => ({ ...state, loading: true })),
  on(AuthActions.loginSuccess, (state, { authData }) => ({
    ...state,
    userInfo: authData.userInfo,
    userData: authData.data,
    isAuthenticated: true,
    loading: false,
  })),
  on(AuthActions.loginFailure, (state, { error }) => ({
    ...state,
    userInfo: null,
    userData: null,
    isAuthenticated: false,
    loading: false,
  })),
  on(AuthActions.setUserInfo, (state, { userInfo }) => ({
    ...state,
    userInfo: userInfo,
    loading: false,
  })),
  on(AuthActions.setLastLoginDateTime, (state, { lastLoginTime }) => ({
    ...state,
    lastLoginDateTime: lastLoginTime
  })),
  on(AuthActions.setClientName, (state, {clientName}) => ({
    ...state,
    clientName: clientName
  })),
  on(AuthActions.setBrowserToken, (state, { browserToken }) => ({
    ...state,
    browserToken: browserToken,
    loading: false,
  })),
  on(AuthActions.setCurrentRole, (state, { currentRole }) => ({
    ...state,
    currentRole: currentRole,
    loading: false,
  })),
  on(AuthActions.initActionData, (state) => ({
    ...state,
    actionList: null,
    loading: true,
  })),
    on(AuthActions.updateUserData, (state, { userData }) => ({
      ...state,
      userData: userData,
      loading: true,
    })),
  );
  
export function clearStateMetaReducer(reducer: ActionReducer<any>): ActionReducer<any> {
  return function (state, action) {
    if (action.type === AuthActions.logoutSuccess.type) {
      state = undefined;
    }
    return reducer(state, action);
  };
}
export const metaReducers: MetaReducer<any>[] = [clearStateMetaReducer];

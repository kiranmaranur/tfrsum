import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AUTH_FEATURE_KEY, AuthState, authAdapter } from './auth.reducer';
export const selectAuthState =
  createFeatureSelector<AuthState>(AUTH_FEATURE_KEY);

const { selectAll, selectEntities } = authAdapter.getSelectors();
export const selectAuthLoaded = createSelector(
  selectAuthState,
  (state: AuthState) => state.loading
);

export const selectAuthError = createSelector(
  selectAuthState,
  (state: AuthState) => state.error
);

export const selectAllAuth = createSelector(
  selectAuthState,
  (state: AuthState) => selectAll(state)
);

export const selectAuthEntities = createSelector(
  selectAuthState,
  (state: AuthState) => selectEntities(state)
);

export const selectSelectedId = createSelector(
  selectAuthState,
  (state: AuthState) => state.selectedId
);

export const selectEntity = createSelector(
  selectAuthEntities,
  selectSelectedId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : undefined)
);

export const selectUser = createSelector(
  selectAuthState,
  (state: AuthState) => state.userInfo
);

export const selectLastLoginTime = createSelector(
  selectAuthState,
  (state: AuthState) => state.lastLoginDateTime
)
export const selectUserData = createSelector(
  selectAuthState,
  (state: AuthState) => state.userData
)

export const selectUserRole = createSelector(
  selectAuthState,
  (state: AuthState) => state.userInfo?.userRole
);

export const selectBrowserToken = createSelector(
  selectAuthState,
  (state: AuthState) => state.browserToken
);

export const selectIsAuthenticated = createSelector(
  selectAuthState,
  (state: AuthState) => state.isAuthenticated
);

export const selectCurrentRole = createSelector(
  selectAuthState,
  (state: AuthState) => state.currentRole
);

export const selectClientName = createSelector(
  selectAuthState,
  (state: AuthState) => state.clientName
);

export const selectViewMsg = createSelector(
  selectAuthState,
  (state: AuthState) => state.msg
)

export const selectSearchList = createSelector(
  selectAuthState,
  (state: AuthState) => state.serachList
)
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ROLE_FEATURE_KEY, RoleState, roleAdapter } from './role.reducer';

// Lookup the 'Role' feature state managed by NgRx
export const selectRoleState =
  createFeatureSelector<RoleState>(ROLE_FEATURE_KEY);

const { selectAll, selectEntities } = roleAdapter.getSelectors();

export const selectRoleLoaded = createSelector(
  selectRoleState,
  (state: RoleState) => state.loaded
);

export const selectRoleError = createSelector(
  selectRoleState,
  (state: RoleState) => state.error
);

export const selectAllRole = createSelector(
  selectRoleState,
  (state: RoleState) => selectAll(state)
);

export const selectRoleEntities = createSelector(
  selectRoleState,
  (state: RoleState) => selectEntities(state)
);

export const selectSelectedId = createSelector(
  selectRoleState,
  (state: RoleState) => state.selectedId
);

export const selectEntity = createSelector(
  selectRoleEntities,
  selectSelectedId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : undefined)
);

export const selectGetAllRoles = createSelector(
  selectRoleState,
  (state:RoleState) => state.roleList
)

export const selectCount = createSelector(
  selectRoleState,
  (state) => state.pendingCheckerApprovalCount
);
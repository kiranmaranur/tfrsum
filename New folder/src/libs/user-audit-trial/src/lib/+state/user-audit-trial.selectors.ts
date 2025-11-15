import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  USER_AUDIT_TRIAL_FEATURE_KEY,
  UserAuditTrialState,
  userAuditTrialAdapter,
} from './user-audit-trial.reducer';

// Lookup the 'UserAuditTrial' feature state managed by NgRx
export const selectUserAuditTrialState =
  createFeatureSelector<UserAuditTrialState>(USER_AUDIT_TRIAL_FEATURE_KEY);

const { selectAll, selectEntities } = userAuditTrialAdapter.getSelectors();

export const selectUserAuditTrialLoaded = createSelector(
  selectUserAuditTrialState,
  (state: UserAuditTrialState) => state.loaded
);

export const selectUserAuditTrialError = createSelector(
  selectUserAuditTrialState,
  (state: UserAuditTrialState) => state.error
);

export const selectAllUserAuditTrial = createSelector(
  selectUserAuditTrialState,
  (state: UserAuditTrialState) => selectAll(state)
);

export const selectUserAuditTrialEntities = createSelector(
  selectUserAuditTrialState,
  (state: UserAuditTrialState) => selectEntities(state)
);

export const selectSelectedId = createSelector(
  selectUserAuditTrialState,
  (state: UserAuditTrialState) => state.selectedId
);

export const selectEntity = createSelector(
  selectUserAuditTrialEntities,
  selectSelectedId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : undefined)
);

import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  USER_REPORT_FEATURE_KEY,
  UserReportState,
  userReportAdapter,
} from './user-report.reducer';

// Lookup the 'UserReport' feature state managed by NgRx
export const selectUserReportState = createFeatureSelector<UserReportState>(
  USER_REPORT_FEATURE_KEY
);

const { selectAll, selectEntities } = userReportAdapter.getSelectors();

export const selectUserReportLoaded = createSelector(
  selectUserReportState,
  (state: UserReportState) => state.loaded
);

export const selectUserReportError = createSelector(
  selectUserReportState,
  (state: UserReportState) => state.error
);

export const selectAllUserReport = createSelector(
  selectUserReportState,
  (state: UserReportState) => selectAll(state)
);

export const selectUserReportEntities = createSelector(
  selectUserReportState,
  (state: UserReportState) => selectEntities(state)
);

export const selectSelectedId = createSelector(
  selectUserReportState,
  (state: UserReportState) => state.selectedId
);

export const selectEntity = createSelector(
  selectUserReportEntities,
  selectSelectedId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : undefined)
);

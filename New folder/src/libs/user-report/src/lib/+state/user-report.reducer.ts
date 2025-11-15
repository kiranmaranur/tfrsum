import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as UserReportActions from './user-report.actions';
import { UserReportEntity } from './user-report.models';

export const USER_REPORT_FEATURE_KEY = 'userReport';

export interface UserReportState extends EntityState<UserReportEntity> {
  selectedId?: string | number; // which UserReport record has been selected
  loaded: boolean; // has the UserReport list been loaded
  error?: string | null; // last known error (if any)
}

export interface UserReportPartialState {
  readonly [USER_REPORT_FEATURE_KEY]: UserReportState;
}

export const userReportAdapter: EntityAdapter<UserReportEntity> =
  createEntityAdapter<UserReportEntity>();

export const initialUserReportState: UserReportState =
  userReportAdapter.getInitialState({
    // set initial required properties
    loaded: false,
  });

const reducer = createReducer(
  initialUserReportState,
  on(UserReportActions.initUserReport, (state) => ({
    ...state,
    loaded: false,
    error: null,
  })),
  on(UserReportActions.loadUserReportSuccess, (state, { userReport }) =>
    userReportAdapter.setAll(userReport, { ...state, loaded: true })
  ),
  on(UserReportActions.loadUserReportFailure, (state, { error }) => ({
    ...state,
    error,
  }))
);

export function userReportReducer(
  state: UserReportState | undefined,
  action: Action
) {
  return reducer(state, action);
}

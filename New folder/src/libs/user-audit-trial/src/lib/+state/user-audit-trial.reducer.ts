import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as UserAuditTrialActions from './user-audit-trial.actions';
import { UserAuditTrialEntity } from './user-audit-trial.models';

export const USER_AUDIT_TRIAL_FEATURE_KEY = 'userAuditTrial';

export interface UserAuditTrialState extends EntityState<UserAuditTrialEntity> {
  selectedId?: string | number; // which UserAuditTrial record has been selected
  loaded: boolean; // has the UserAuditTrial list been loaded
  error?: string | null; // last known error (if any)
}

export interface UserAuditTrialPartialState {
  readonly [USER_AUDIT_TRIAL_FEATURE_KEY]: UserAuditTrialState;
}

export const userAuditTrialAdapter: EntityAdapter<UserAuditTrialEntity> =
  createEntityAdapter<UserAuditTrialEntity>();

export const initialUserAuditTrialState: UserAuditTrialState =
  userAuditTrialAdapter.getInitialState({
    // set initial required properties
    loaded: false,
  });

const reducer = createReducer(
  initialUserAuditTrialState,
  on(UserAuditTrialActions.initUserAuditTrial, (state) => ({
    ...state,
    loaded: false,
    error: null,
  })),
  on(
    UserAuditTrialActions.loadUserAuditTrialSuccess,
    (state, { userAuditTrial }) =>
      userAuditTrialAdapter.setAll(userAuditTrial, { ...state, loaded: true })
  ),
  on(UserAuditTrialActions.loadUserAuditTrialFailure, (state, { error }) => ({
    ...state,
    error,
  }))
);

export function userAuditTrialReducer(
  state: UserAuditTrialState | undefined,
  action: Action
) {
  return reducer(state, action);
}

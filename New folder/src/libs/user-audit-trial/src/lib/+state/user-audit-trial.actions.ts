import { createAction, props } from '@ngrx/store';
import { UserAuditTrialEntity } from './user-audit-trial.models';

export const initUserAuditTrial = createAction('[UserAuditTrial Page] Init');

export const loadUserAuditTrialSuccess = createAction(
  '[UserAuditTrial/API] Load UserAuditTrial Success',
  props<{ userAuditTrial: UserAuditTrialEntity[] }>()
);

export const loadUserAuditTrialFailure = createAction(
  '[UserAuditTrial/API] Load UserAuditTrial Failure',
  props<{ error: any }>()
);

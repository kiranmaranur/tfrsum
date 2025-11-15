import { createAction, props } from '@ngrx/store';
import { UserReportEntity } from './user-report.models';

export const initUserReport = createAction('[UserReport Page] Init');

export const loadUserReportSuccess = createAction(
  '[UserReport/API] Load UserReport Success',
  props<{ userReport: UserReportEntity[] }>()
);

export const loadUserReportFailure = createAction(
  '[UserReport/API] Load UserReport Failure',
  props<{ error: any }>()
);

import { Action } from '@ngrx/store';

import * as UserReportActions from './user-report.actions';
import { UserReportEntity } from './user-report.models';
import {
  UserReportState,
  initialUserReportState,
  userReportReducer,
} from './user-report.reducer';

describe('UserReport Reducer', () => {
  const createUserReportEntity = (id: string, name = ''): UserReportEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('valid UserReport actions', () => {
    it('loadUserReportSuccess should return the list of known UserReport', () => {
      const userReport = [
        createUserReportEntity('PRODUCT-AAA'),
        createUserReportEntity('PRODUCT-zzz'),
      ];
      const action = UserReportActions.loadUserReportSuccess({ userReport });

      const result: UserReportState = userReportReducer(
        initialUserReportState,
        action
      );

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = userReportReducer(initialUserReportState, action);

      expect(result).toBe(initialUserReportState);
    });
  });
});

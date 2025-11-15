import { Action } from '@ngrx/store';

import * as UserAuditTrialActions from './user-audit-trial.actions';
import { UserAuditTrialEntity } from './user-audit-trial.models';
import {
  UserAuditTrialState,
  initialUserAuditTrialState,
  userAuditTrialReducer,
} from './user-audit-trial.reducer';

describe('UserAuditTrial Reducer', () => {
  const createUserAuditTrialEntity = (
    id: string,
    name = ''
  ): UserAuditTrialEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('valid UserAuditTrial actions', () => {
    it('loadUserAuditTrialSuccess should return the list of known UserAuditTrial', () => {
      const userAuditTrial = [
        createUserAuditTrialEntity('PRODUCT-AAA'),
        createUserAuditTrialEntity('PRODUCT-zzz'),
      ];
      const action = UserAuditTrialActions.loadUserAuditTrialSuccess({
        userAuditTrial,
      });

      const result: UserAuditTrialState = userAuditTrialReducer(
        initialUserAuditTrialState,
        action
      );

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = userAuditTrialReducer(initialUserAuditTrialState, action);

      expect(result).toBe(initialUserAuditTrialState);
    });
  });
});

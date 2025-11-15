import { UserAuditTrialEntity } from './user-audit-trial.models';
import {
  userAuditTrialAdapter,
  UserAuditTrialPartialState,
  initialUserAuditTrialState,
} from './user-audit-trial.reducer';
import * as UserAuditTrialSelectors from './user-audit-trial.selectors';

describe('UserAuditTrial Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getUserAuditTrialId = (it: UserAuditTrialEntity) => it.id;
  const createUserAuditTrialEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as UserAuditTrialEntity);

  let state: UserAuditTrialPartialState;

  beforeEach(() => {
    state = {
      userAuditTrial: userAuditTrialAdapter.setAll(
        [
          createUserAuditTrialEntity('PRODUCT-AAA'),
          createUserAuditTrialEntity('PRODUCT-BBB'),
          createUserAuditTrialEntity('PRODUCT-CCC'),
        ],
        {
          ...initialUserAuditTrialState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
        }
      ),
    };
  });

  describe('UserAuditTrial Selectors', () => {
    it('selectAllUserAuditTrial() should return the list of UserAuditTrial', () => {
      const results = UserAuditTrialSelectors.selectAllUserAuditTrial(state);
      const selId = getUserAuditTrialId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectEntity() should return the selected Entity', () => {
      const result = UserAuditTrialSelectors.selectEntity(
        state
      ) as UserAuditTrialEntity;
      const selId = getUserAuditTrialId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectUserAuditTrialLoaded() should return the current "loaded" status', () => {
      const result = UserAuditTrialSelectors.selectUserAuditTrialLoaded(state);

      expect(result).toBe(true);
    });

    it('selectUserAuditTrialError() should return the current "error" state', () => {
      const result = UserAuditTrialSelectors.selectUserAuditTrialError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });
});

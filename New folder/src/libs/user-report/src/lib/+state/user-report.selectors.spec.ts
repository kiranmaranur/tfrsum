import { UserReportEntity } from './user-report.models';
import {
  userReportAdapter,
  UserReportPartialState,
  initialUserReportState,
} from './user-report.reducer';
import * as UserReportSelectors from './user-report.selectors';

describe('UserReport Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getUserReportId = (it: UserReportEntity) => it.id;
  const createUserReportEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as UserReportEntity);

  let state: UserReportPartialState;

  beforeEach(() => {
    state = {
      userReport: userReportAdapter.setAll(
        [
          createUserReportEntity('PRODUCT-AAA'),
          createUserReportEntity('PRODUCT-BBB'),
          createUserReportEntity('PRODUCT-CCC'),
        ],
        {
          ...initialUserReportState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
        }
      ),
    };
  });

  describe('UserReport Selectors', () => {
    it('selectAllUserReport() should return the list of UserReport', () => {
      const results = UserReportSelectors.selectAllUserReport(state);
      const selId = getUserReportId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectEntity() should return the selected Entity', () => {
      const result = UserReportSelectors.selectEntity(
        state
      ) as UserReportEntity;
      const selId = getUserReportId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectUserReportLoaded() should return the current "loaded" status', () => {
      const result = UserReportSelectors.selectUserReportLoaded(state);

      expect(result).toBe(true);
    });

    it('selectUserReportError() should return the current "error" state', () => {
      const result = UserReportSelectors.selectUserReportError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });
});

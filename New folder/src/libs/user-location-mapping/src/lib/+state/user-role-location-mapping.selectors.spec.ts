import { UserRoleLocationMappingEntity } from './user-role-location-mapping.models';
import {
  userRoleLocationMappingAdapter,
  UserRoleLocationMappingPartialState,
  initialUserRoleLocationMappingState,
} from './user-role-location-mapping.reducer';
import * as UserRoleLocationMappingSelectors from './user-role-location-mapping.selectors';

describe('UserRoleLocationMapping Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getUserRoleLocationMappingId = (it: UserRoleLocationMappingEntity) =>
    it.id;
  const createUserRoleLocationMappingEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as UserRoleLocationMappingEntity);

  let state: UserRoleLocationMappingPartialState;

  beforeEach(() => {
    state = {
      userRoleLocationMapping: userRoleLocationMappingAdapter.setAll(
        [
          createUserRoleLocationMappingEntity('PRODUCT-AAA'),
          createUserRoleLocationMappingEntity('PRODUCT-BBB'),
          createUserRoleLocationMappingEntity('PRODUCT-CCC'),
        ],
        {
          ...initialUserRoleLocationMappingState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
        }
      ),
    };
  });

  describe('UserRoleLocationMapping Selectors', () => {
    it('selectAllUserRoleLocationMapping() should return the list of UserRoleLocationMapping', () => {
      const results =
        UserRoleLocationMappingSelectors.selectAllUserRoleLocationMapping(
          state
        );
      const selId = getUserRoleLocationMappingId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectEntity() should return the selected Entity', () => {
      const result = UserRoleLocationMappingSelectors.selectEntity(
        state
      ) as UserRoleLocationMappingEntity;
      const selId = getUserRoleLocationMappingId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectUserRoleLocationMappingLoaded() should return the current "loaded" status', () => {
      const result =
        UserRoleLocationMappingSelectors.selectUserRoleLocationMappingLoaded(
          state
        );

      expect(result).toBe(true);
    });

    it('selectUserRoleLocationMappingError() should return the current "error" state', () => {
      const result =
        UserRoleLocationMappingSelectors.selectUserRoleLocationMappingError(
          state
        );

      expect(result).toBe(ERROR_MSG);
    });
  });
});

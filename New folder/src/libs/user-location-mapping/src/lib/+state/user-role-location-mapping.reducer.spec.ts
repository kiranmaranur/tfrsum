import { Action } from '@ngrx/store';

import * as UserRoleLocationMappingActions from './user-role-location-mapping.actions';
import { UserRoleLocationMappingEntity } from './user-role-location-mapping.models';
import {
  UserRoleLocationMappingState,
  initialUserRoleLocationMappingState,
  userRoleLocationMappingReducer,
} from './user-role-location-mapping.reducer';

describe('UserRoleLocationMapping Reducer', () => {
  const createUserRoleLocationMappingEntity = (
    id: string,
    name = ''
  ): UserRoleLocationMappingEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('valid UserRoleLocationMapping actions', () => {
    it('loadUserRoleLocationMappingSuccess should return the list of known UserRoleLocationMapping', () => {
      const userRoleLocationMapping = [
        createUserRoleLocationMappingEntity('PRODUCT-AAA'),
        createUserRoleLocationMappingEntity('PRODUCT-zzz'),
      ];
      const action =
        UserRoleLocationMappingActions.loadUserRoleLocationMappingSuccess({
          userRoleLocationMapping,
        });

      const result: UserRoleLocationMappingState =
        userRoleLocationMappingReducer(
          initialUserRoleLocationMappingState,
          action
        );

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = userRoleLocationMappingReducer(
        initialUserRoleLocationMappingState,
        action
      );

      expect(result).toBe(initialUserRoleLocationMappingState);
    });
  });
});

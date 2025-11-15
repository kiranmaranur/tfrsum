import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as UserRoleLocationMappingActions from './user-role-location-mapping.actions';
import { UserRoleLocationMappingDTO, UserRoleLocationMappingEntity } from './user-role-location-mapping.models';

export const USER_ROLE_LOCATION_MAPPING_FEATURE_KEY = 'userRoleLocationMapping';
export interface UserRoleLocationMappingState {
  userRoleLocationMappingDTO: UserRoleLocationMappingDTO | null | undefined;
  selectedId?: string | number; // which UserRoleLocationMapping record has been selected
  loaded: boolean; // has the UserRoleLocationMapping list been loaded
  error?: string | null; // last known error (if any)
  userDetailsCount:number

} 

export const initialUserRoleLocationMappingState: UserRoleLocationMappingState =
  {
    userRoleLocationMappingDTO: null,
    loaded: false,
    userDetailsCount: 0
  };

const reducer = createReducer(
  initialUserRoleLocationMappingState,
  on(UserRoleLocationMappingActions.initUserRoleLocationMapping, (state) => ({
    ...state,
    userDetailsCount: 0,
    loaded: false,

    userRoleLocationMappingDTO: undefined,
    error: null,
  })),

  on(UserRoleLocationMappingActions.loadUserRole, (state) => ({
    ...state,
    loaded: true,

  })),

  on(
    UserRoleLocationMappingActions.loadUserRoleSuccess,
    (state, { userRoleLocationMappingDTO,userDetailsCount }) => ({
      ...state,
      userRoleLocationMappingDTO,
      userDetailsCount : userDetailsCount,
      loaded: false,
    }),
  ),
  on(
    UserRoleLocationMappingActions.loadUserRoleFailure,
    (state, { error }) => ({
      ...state,
      error,
      userRoleLocationMappingDTO :null,
      loaded: false,
    }),
  ),
  on(UserRoleLocationMappingActions.loadPendingUser, (state) => ({
    ...state,
    loaded: true
  })),
  on(UserRoleLocationMappingActions.loadPendingUserSuccess, (state,{userRoleLocationMappingDTO,}) => ({
    ...state,
    userRoleLocationMappingDTO,
    loaded:false
  })),
  on(UserRoleLocationMappingActions.loadPendingUserFailure, (state,{error}) =>({
    ...state,
    loaded: false,
    userRoleLocationMappingDTO :null,
    error
  }))
);

export function userRoleLocationMappingReducer(
  state: UserRoleLocationMappingState | undefined,
  action: Action,
) {
  return reducer(state, action);
}
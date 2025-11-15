import { createAction, props } from '@ngrx/store';
import { UserMappingPayload, UserRoleLocationMappingDTO, UserRoleLocationMappingEntity } from './user-role-location-mapping.models';

export const initUserRoleLocationMapping = createAction(
  '[UserRoleLocationMapping Page] Init',
);

export const loadUserRole = createAction(
  '[UserRoleLocationMapping/API] Load UserRoleLocationMapping ',
  props<{ payload: UserMappingPayload }>(),
);
export const loadUserRoleSuccess = createAction(
  '[UserRoleLocationMapping/API] Load UserRoleLocationMapping Success',
  props<{ userRoleLocationMappingDTO: UserRoleLocationMappingDTO ,userDetailsCount:number}>(),
);

export const loadUserRoleFailure = createAction(
  '[UserRoleLocationMapping/API] Load UserRoleLocationMapping Failure',
  props<{ error: any }>(),
);


export const loadPendingUser = createAction(
  '[UserRoleLocationMapping/API] Load PendingUserLocationMapping ',
  props<{ payload: UserMappingPayload }>(),
);
export const loadPendingUserSuccess = createAction(
  '[UserRoleLocationMapping/API] Load PendingUserLocationMapping Success',
  props<{ userRoleLocationMappingDTO: UserRoleLocationMappingDTO }>(),
);

export const loadPendingUserFailure = createAction(
  '[UserRoleLocationMapping/API] Load PendingUserLocationMapping Failure',
  props<{ error: any }>(),
);



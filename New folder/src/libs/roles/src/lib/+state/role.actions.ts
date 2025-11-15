import { createAction, props } from '@ngrx/store';
import { RoleEntity, RoleResponseModel } from './role.models';

export const initRole = createAction('[Role Page] Init');

export const loadRoleSuccess = createAction(
  '[Role/API] Load Role Success',
  props<{ role: RoleEntity[] }>()
);

export const loadRoleFailure = createAction(
  '[Role/API] Load Role Failure',
  props<{ error: any }>()
);

export const getAllRoles = createAction(
  '[Roles/API] Load All Roles',
  props<{payload: any}>()
);

export const getAllRoleSuccess = createAction(
  '[Roles/API] Load All Roles Success',
  props<{roleList:RoleResponseModel[],count:number}>()
);

export const getAllRoleFailure = createAction(
  '[Roles/API] Load All Roles Failure',
  props<{error:any}>()
);
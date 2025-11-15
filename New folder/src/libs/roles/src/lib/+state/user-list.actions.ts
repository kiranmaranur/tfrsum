import { createAction, props } from '@ngrx/store';
import { UserRolesPendingResponseModel } from './role.models';

export const initUserList = createAction('[Awating UserList Page] Init');


export const loadUserListSuccess = createAction(
  '[Role/API] Load UserList Success',
  props<{ userList:any }>()
);

export const loadUserListFailure = createAction(
  '[Role/API] Load UserList Failure',
  props<{ error: any }>()
);
export const getAllAwatingCheckerApprovalData = createAction(
  '[Roles/API] Load All Awating checker Approval Data',
  props<{payload: any}>()
);

export const getAllAwatingCheckerApprovalDataSuccess = createAction(
  '[Roles/API] Load All Awating checker Approval Data Success',
  props<{userList:UserRolesPendingResponseModel[],count:number}>()
);

export const getAllAwatingCheckerApprovalDataFailure = createAction(
  '[Roles/API] Load AllAwating checker Approval Failure',
  props<{error:any}>()
);
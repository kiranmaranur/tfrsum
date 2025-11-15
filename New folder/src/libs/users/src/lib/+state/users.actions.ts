import { createAction, props } from '@ngrx/store';
import { UserDetailsPending, UsersEntity, usersList } from './users.models';

export const initUsers = createAction('[Users Page] Init');

export const loadUsersSuccess = createAction(
  '[Users/API] Load Users Success',
  props<{ users: UsersEntity[] }>()
);

export const loadUsersFailure = createAction(
  '[Users/API] Load Users Failure',
  props<{ error: any }>()
);

export const getAllUsers = createAction(
  '[Users/API] Load All Users',
  props<{userType: any}>()
);

export const getAllUsersSuccess = createAction(
  '[Users/API] Load All Users Success',
  props<{usersList:usersList[],userDetailsCount:number}>()
);

export const getAllUsersFailure = createAction(
  '[Users/API] Load All Users Failure',
  props<{error:any}>()
);

export const getActiveUsers = createAction(
  '[Users/API] Load Active Users',
  
);

export const getActiveUsersSuccess = createAction(
  '[Users/API] Load Active Users Success',
  props<{activeUsersList:usersList[],userDetailsCount:number}>()
);

export const getActiveUsersFailure = createAction(
  '[Users/API] Load Active Users Failure',
  props<{error:any}>()
);

export const getUserDetailsPendingList = createAction(
  '[Users/API] Load pending Users List'
);

export const getUserDetailsPendingListSuccess =createAction(
  '[Users/API] Load Pending Users List Success',
  props<{userDetailsPending:usersList[],userDetailsCount:number}>()
)

export const getUserDetailsPendingListFailure =createAction(
  '[Users/API] Load Pending Users List Success',
  props<{error:any}>()
)

export const getUserDetailsAuditList = createAction (
  '[Users/API] Load Users Details Audit List',
   props<{userType: any}>()
)

export const getUserDetailsAuditListSuccess = createAction (
  '[Users/API] Load Users Details Audit List Success',
  props<{userDetailsAuditList : usersList[],userDetailsCount:number}>()
)

export const getUserDetailsAuditListFailure = createAction (
  '[Users/API] Load Users Details AUdit Trail Failure',
  props<{error:any}>()
)
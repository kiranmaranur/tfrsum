import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as UsersActions from './user-list.actions';
import { RoleEntity, RoleResponseModel, UserEntity, UserRolesPendingResponseModel } from './role.models';

export const USERLIST_FEATURE_KEY = 'user';

export interface UserListState extends EntityState<UserEntity>{
  selectedId?: string | number; 
   loaded: boolean;
  error?: string | null;
  userList:UserRolesPendingResponseModel[];
  count:number
}
export const userAdapter: EntityAdapter<UserEntity> =
  createEntityAdapter<UserEntity>();

export const initialUserState: UserListState = userAdapter.getInitialState({
  // set initial required properties
  loaded: false,
  userList:[],
  count:0
});

export interface UserPartialState {
  readonly [USERLIST_FEATURE_KEY]: UserListState;
}
const reducer = createReducer(
  initialUserState,
  on(UsersActions.initUserList, (state) => ({
    ...state,
    loaded: false,
    error: null,
  })),
  on(UsersActions.loadUserListSuccess, (state, { userList }) =>
    userAdapter.setAll(userList, { ...state, loaded: true })
  ),
  on(UsersActions.loadUserListFailure, (state, { error }) => ({ ...state, error })),
  on(UsersActions.getAllAwatingCheckerApprovalData,(state) => ({
    ...state,
    loaded:false,
    error:null
  })),
  on(UsersActions.getAllAwatingCheckerApprovalDataSuccess, (state,{userList,count}) =>({
    ...state,
    userList:userList,
    count:count,
    loaded:true
  })),
  on(UsersActions.getAllAwatingCheckerApprovalDataFailure,(state,{error})=>({
    ...state,
    error:error
  })),
);



export function userListReducer(state: UserListState | undefined, action: Action) {
  return reducer(state, action);
}



import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';
import * as UsersActions from './users.actions';
import { UsersEntity, usersList } from './users.models';

export const USERS_FEATURE_KEY = 'users';

export interface UsersState extends EntityState<UsersEntity> {
  selectedId?: string | number; // which Users record has been selected
  loaded: boolean; // has the Users list been loaded
  error?: string | null; // last known error (if any)
  usersList : usersList[],
  userDetailsCount:number
}

export interface UsersPartialState {
  readonly [USERS_FEATURE_KEY]: UsersState;
}

export const usersAdapter: EntityAdapter<UsersEntity> =
  createEntityAdapter<UsersEntity>();

export const initialUsersState: UsersState = usersAdapter.getInitialState({
  loaded: false,
  usersList : [],
  userDetailsCount:0
});

const reducer = createReducer(
  initialUsersState,
  on(UsersActions.initUsers, (state) => ({
    ...state,
    loaded: false,
    error: null,
  })),
  on(UsersActions.loadUsersSuccess, (state, { users }) =>
    usersAdapter.setAll(users, { ...state, loaded: true })
  ),
  on(UsersActions.loadUsersFailure, (state, { error }) => ({ ...state, error })),

  on(UsersActions.getAllUsers,(state) => ({
    ...state,
    loaded:false,
    error:null
  })),
  on(UsersActions.getAllUsersSuccess, (state,{usersList,userDetailsCount}) =>({
    ...state,
    usersList:usersList,
    userDetailsCount:userDetailsCount,
    loaded:true
  })),
  on(UsersActions.getAllUsersFailure,(state,{error})=>({
    ...state,
    error:error
  })),
  on(UsersActions.getActiveUsers,(state) => ({
    ...state,
    loaded:false,
    error:null
  })),
  on(UsersActions.getActiveUsersSuccess, (state,{activeUsersList,userDetailsCount}) =>({
    ...state,
    usersList:activeUsersList,
    userDetailsCount:userDetailsCount,
    loaded:true
  })),
  on(UsersActions.getActiveUsersFailure,(state,{error})=>({
    ...state,
    error:error
  })),
  on(UsersActions.getUserDetailsPendingList,(state) =>({
    ...state,
    loaded:false,
    error:null
  })),
  on(UsersActions.getUserDetailsPendingListSuccess,(state,{userDetailsPending,userDetailsCount}) =>({
    ...state,
    loaded:true,
    usersList:userDetailsPending,
    userDetailsCount:userDetailsCount,
  })),
  on(UsersActions.getUserDetailsPendingListFailure,(state,{error}) =>({
    ...state,
    error:error
  })),
  on(UsersActions.getUserDetailsAuditList, (state) =>({
    ...state,
    loaded:false,
    error: null
  })),
  on(UsersActions.getUserDetailsAuditListSuccess,(state,{userDetailsAuditList,userDetailsCount}) =>({
    ...state,
    loaded: true,
    usersList:userDetailsAuditList,
    userDetailsCount:userDetailsCount,
  })),
  on(UsersActions.getUserDetailsAuditListFailure, (state,{error}) =>({
    ...state,
    error:error
  })),
)

export function usersReducer(state: UsersState | undefined, action: Action) {
  return reducer(state, action);
}

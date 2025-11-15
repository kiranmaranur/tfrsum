import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as RoleActions from './role.actions';
import { RoleEntity, RoleResponseModel } from './role.models';

export const ROLE_FEATURE_KEY = 'role';

export interface RoleState extends EntityState<RoleEntity> {
  selectedId?: string | number; // which Role record has been selected
  loaded: boolean; // has the Role list been loaded
  error?: string | null; // last known error (if any)
  roleList:RoleResponseModel[];
  pendingCheckerApprovalCount:number;
}

export interface RolePartialState {
  readonly [ROLE_FEATURE_KEY]: RoleState;
}

export const roleAdapter: EntityAdapter<RoleEntity> =
  createEntityAdapter<RoleEntity>();

export const initialRoleState: RoleState = roleAdapter.getInitialState({
  // set initial required properties
  loaded: false,
  roleList:[],
  pendingCheckerApprovalCount:0
});

const reducer = createReducer(
  initialRoleState,
  on(RoleActions.initRole, (state) => ({
    ...state,
    loaded: false,
    error: null,
  })),
  on(RoleActions.loadRoleSuccess, (state, { role }) =>
    roleAdapter.setAll(role, { ...state, loaded: true })
  ),
  on(RoleActions.loadRoleFailure, (state, { error }) => ({ ...state, error })),
  on(RoleActions.getAllRoles,(state) => ({
    ...state,
    loaded:false,
    error:null
  })),
  on(RoleActions.getAllRoleSuccess, (state,{roleList,count}) =>({
    ...state,
    roleList:roleList,
    pendingCheckerApprovalCount:count,
    loaded:true
  })),
  on(RoleActions.getAllRoleFailure,(state,{error})=>({
    ...state,
    error:error
  })),
);

export function roleReducer(state: RoleState | undefined, action: Action) {
  return reducer(state, action);
}

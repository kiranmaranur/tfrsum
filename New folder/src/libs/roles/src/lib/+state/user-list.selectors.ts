import { createFeatureSelector, createSelector } from '@ngrx/store';
import {USERLIST_FEATURE_KEY,UserListState,userAdapter} from './user-list.reducer';

// Lookup the 'Role' feature state managed by NgRx
export const selectUserListState =
  createFeatureSelector<UserListState>(USERLIST_FEATURE_KEY);

const { selectAll, selectEntities } = userAdapter.getSelectors();

export const selectUserLoaded = createSelector(
  selectUserListState,
  (state: UserListState) => state.loaded
);

export const selectUserError = createSelector(
  selectUserListState,
  (state: UserListState) => state.error
);



export const selectUserListEntities = createSelector(
  selectUserListState,
  (state: UserListState) => selectEntities(state)
);

export const selectSelectedId = createSelector(
  selectUserListState,
  (state: UserListState) => state.selectedId
);

export const selectEntity = createSelector(
  selectUserListEntities,
  selectSelectedId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : undefined)
);

export const selectGetAllUserList = createSelector(
  selectUserListState,
  (state:UserListState) => state.userList
)

export const selectAwatingCheckerCount = createSelector(
  selectUserListState,
  (state) => state.count
);

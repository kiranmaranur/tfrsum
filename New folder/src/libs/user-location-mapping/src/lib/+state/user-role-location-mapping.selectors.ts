import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  USER_ROLE_LOCATION_MAPPING_FEATURE_KEY,
  UserRoleLocationMappingState,
  
} from './user-role-location-mapping.reducer';

// Lookup the 'UserRoleLocationMapping' feature state managed by NgRx
export const selectUserRoleLocationMappingState =
  createFeatureSelector<UserRoleLocationMappingState>(
    USER_ROLE_LOCATION_MAPPING_FEATURE_KEY,
  );

export const selectUserRoleLocationMappingLoaded = createSelector(
  selectUserRoleLocationMappingState,
  (state: UserRoleLocationMappingState) => state.loaded,
);

export const selectUserRoleLocationMappingError = createSelector(
  selectUserRoleLocationMappingState,
  (state: UserRoleLocationMappingState) => state.error,
);

export const selectSelectedId = createSelector(
  selectUserRoleLocationMappingState,
  (state: UserRoleLocationMappingState) => state.selectedId,
);


export const selectAllUserRolesList = createSelector(
  selectUserRoleLocationMappingState,
  (state: UserRoleLocationMappingState) => state.userRoleLocationMappingDTO
);

export const selectUserName = createSelector(
  selectUserRoleLocationMappingState,
  (state: UserRoleLocationMappingState) => state.userRoleLocationMappingDTO?.userName
);
export const selectEmailId = createSelector(
  selectUserRoleLocationMappingState,
  (state: UserRoleLocationMappingState) => state.userRoleLocationMappingDTO?.emailId
);
export const selectMappingDataList = createSelector(
  selectUserRoleLocationMappingState,
  (state: UserRoleLocationMappingState) => state.userRoleLocationMappingDTO?.mappingDataList
);

export const selectSoleLocation = createSelector(
  selectUserRoleLocationMappingState,
  (state: UserRoleLocationMappingState) => state.userRoleLocationMappingDTO?.locationMaster?.map((solLocation)=>
    solLocation.solLocation)
);
export const userDetailsCount = createSelector(
  selectUserRoleLocationMappingState,
  (state) => state.userDetailsCount
);
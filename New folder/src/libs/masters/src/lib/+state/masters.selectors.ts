import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  MASTERS_FEATURE_KEY,
  MastersState,
  mastersAdapter,
} from './masters.reducer';

// Lookup the 'Masters' feature state managed by NgRx
export const selectMastersState =
  createFeatureSelector<MastersState>(MASTERS_FEATURE_KEY);

const { selectAll, selectEntities } = mastersAdapter.getSelectors();

export const selectMastersLoaded = createSelector(
  selectMastersState,
  (state: MastersState) => state.loaded
);

export const selectMastersError = createSelector(
  selectMastersState,
  (state: MastersState) => state.error
);

export const selectAllMasters = createSelector(
  selectMastersState,
  (state: MastersState) => selectAll(state)
);

export const selectMastersEntities = createSelector(
  selectMastersState,
  (state: MastersState) => selectEntities(state)
);

export const selectSelectedId = createSelector(
  selectMastersState,
  (state: MastersState) => state.selectedId
);

export const selectEntity = createSelector(
  selectMastersEntities,
  selectSelectedId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : undefined)
);

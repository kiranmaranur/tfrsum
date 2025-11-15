import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  CONFIGURATION_FEATURE_KEY,
  ConfigurationState,
  configurationAdapter,
} from './configuration.reducer';

// Lookup the 'Configuration' feature state managed by NgRx
export const selectConfigurationState =
  createFeatureSelector<ConfigurationState>(CONFIGURATION_FEATURE_KEY);

const { selectAll, selectEntities } = configurationAdapter.getSelectors();

export const selectConfigurationLoaded = createSelector(
  selectConfigurationState,
  (state: ConfigurationState) => state.loaded
);

export const selectConfigurationError = createSelector(
  selectConfigurationState,
  (state: ConfigurationState) => state.error
);

export const selectAllConfiguration = createSelector(
  selectConfigurationState,
  (state: ConfigurationState) => selectAll(state)
);

export const selectConfigurationEntities = createSelector(
  selectConfigurationState,
  (state: ConfigurationState) => selectEntities(state)
);

export const selectSelectedId = createSelector(
  selectConfigurationState,
  (state: ConfigurationState) => state.selectedId
);

export const selectEntity = createSelector(
  selectConfigurationEntities,
  selectSelectedId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : undefined)
);

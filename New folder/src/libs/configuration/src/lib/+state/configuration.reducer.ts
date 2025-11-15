import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as ConfigurationActions from './configuration.actions';
import { ConfigurationEntity } from './configuration.models';

export const CONFIGURATION_FEATURE_KEY = 'configuration';

export interface ConfigurationState extends EntityState<ConfigurationEntity> {
  selectedId?: string | number; // which Configuration record has been selected
  loaded: boolean; // has the Configuration list been loaded
  error?: string | null; // last known error (if any)
}

export interface ConfigurationPartialState {
  readonly [CONFIGURATION_FEATURE_KEY]: ConfigurationState;
}

export const configurationAdapter: EntityAdapter<ConfigurationEntity> =
  createEntityAdapter<ConfigurationEntity>();

export const initialConfigurationState: ConfigurationState =
  configurationAdapter.getInitialState({
    // set initial required properties
    loaded: false,
  });

const reducer = createReducer(
  initialConfigurationState,
  on(ConfigurationActions.initConfiguration, (state) => ({
    ...state,
    loaded: false,
    error: null,
  })),
  on(
    ConfigurationActions.loadConfigurationSuccess,
    (state, { configuration }) =>
      configurationAdapter.setAll(configuration, { ...state, loaded: true })
  ),
  on(ConfigurationActions.loadConfigurationFailure, (state, { error }) => ({
    ...state,
    error,
  }))
);

export function configurationReducer(
  state: ConfigurationState | undefined,
  action: Action
) {
  return reducer(state, action);
}

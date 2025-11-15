import { Action } from '@ngrx/store';

import * as ConfigurationActions from './configuration.actions';
import { ConfigurationEntity } from './configuration.models';
import {
  ConfigurationState,
  initialConfigurationState,
  configurationReducer,
} from './configuration.reducer';

describe('Configuration Reducer', () => {
  const createConfigurationEntity = (
    id: string,
    name = ''
  ): ConfigurationEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('valid Configuration actions', () => {
    it('loadConfigurationSuccess should return the list of known Configuration', () => {
      const configuration = [
        createConfigurationEntity('PRODUCT-AAA'),
        createConfigurationEntity('PRODUCT-zzz'),
      ];
      const action = ConfigurationActions.loadConfigurationSuccess({
        configuration,
      });

      const result: ConfigurationState = configurationReducer(
        initialConfigurationState,
        action
      );

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = configurationReducer(initialConfigurationState, action);

      expect(result).toBe(initialConfigurationState);
    });
  });
});

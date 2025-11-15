import { ConfigurationEntity } from './configuration.models';
import {
  configurationAdapter,
  ConfigurationPartialState,
  initialConfigurationState,
} from './configuration.reducer';
import * as ConfigurationSelectors from './configuration.selectors';

describe('Configuration Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getConfigurationId = (it: ConfigurationEntity) => it.id;
  const createConfigurationEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as ConfigurationEntity);

  let state: ConfigurationPartialState;

  beforeEach(() => {
    state = {
      configuration: configurationAdapter.setAll(
        [
          createConfigurationEntity('PRODUCT-AAA'),
          createConfigurationEntity('PRODUCT-BBB'),
          createConfigurationEntity('PRODUCT-CCC'),
        ],
        {
          ...initialConfigurationState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
        }
      ),
    };
  });

  describe('Configuration Selectors', () => {
    it('selectAllConfiguration() should return the list of Configuration', () => {
      const results = ConfigurationSelectors.selectAllConfiguration(state);
      const selId = getConfigurationId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectEntity() should return the selected Entity', () => {
      const result = ConfigurationSelectors.selectEntity(
        state
      ) as ConfigurationEntity;
      const selId = getConfigurationId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectConfigurationLoaded() should return the current "loaded" status', () => {
      const result = ConfigurationSelectors.selectConfigurationLoaded(state);

      expect(result).toBe(true);
    });

    it('selectConfigurationError() should return the current "error" state', () => {
      const result = ConfigurationSelectors.selectConfigurationError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });
});

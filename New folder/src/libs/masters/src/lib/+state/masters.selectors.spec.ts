import { MastersEntity } from './masters.models';
import {
  mastersAdapter,
  MastersPartialState,
  initialMastersState,
} from './masters.reducer';
import * as MastersSelectors from './masters.selectors';

describe('Masters Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getMastersId = (it: MastersEntity) => it.id;
  const createMastersEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as MastersEntity);

  let state: MastersPartialState;

  beforeEach(() => {
    state = {
      masters: mastersAdapter.setAll(
        [
          createMastersEntity('PRODUCT-AAA'),
          createMastersEntity('PRODUCT-BBB'),
          createMastersEntity('PRODUCT-CCC'),
        ],
        {
          ...initialMastersState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
        }
      ),
    };
  });

  describe('Masters Selectors', () => {
    it('selectAllMasters() should return the list of Masters', () => {
      const results = MastersSelectors.selectAllMasters(state);
      const selId = getMastersId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectEntity() should return the selected Entity', () => {
      const result = MastersSelectors.selectEntity(state) as MastersEntity;
      const selId = getMastersId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectMastersLoaded() should return the current "loaded" status', () => {
      const result = MastersSelectors.selectMastersLoaded(state);

      expect(result).toBe(true);
    });

    it('selectMastersError() should return the current "error" state', () => {
      const result = MastersSelectors.selectMastersError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });
});

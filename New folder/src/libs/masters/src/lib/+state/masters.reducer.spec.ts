import { Action } from '@ngrx/store';

import * as MastersActions from './masters.actions';
import { MastersEntity } from './masters.models';
import {
  MastersState,
  initialMastersState,
  mastersReducer,
} from './masters.reducer';

describe('Masters Reducer', () => {
  const createMastersEntity = (id: string, name = ''): MastersEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('valid Masters actions', () => {
    it('loadMastersSuccess should return the list of known Masters', () => {
      const masters = [
        createMastersEntity('PRODUCT-AAA'),
        createMastersEntity('PRODUCT-zzz'),
      ];
      const action = MastersActions.loadMastersSuccess({ masters });

      const result: MastersState = mastersReducer(initialMastersState, action);

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = mastersReducer(initialMastersState, action);

      expect(result).toBe(initialMastersState);
    });
  });
});

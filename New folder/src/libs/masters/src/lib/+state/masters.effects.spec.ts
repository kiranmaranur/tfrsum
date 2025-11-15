import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';

import * as MastersActions from './masters.actions';
import { MastersEffects } from './masters.effects';

describe('MastersEffects', () => {
  let actions: Observable<Action>;
  let effects: MastersEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        MastersEffects,
        provideMockActions(() => actions),
        provideMockStore(),
      ],
    });

    effects = TestBed.inject(MastersEffects);
  });

  describe('init$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: MastersActions.initMasters() });

      const expected = hot('-a-|', {
        a: MastersActions.loadMastersSuccess({ masters: [] }),
      });

      expect(effects.init$).toBeObservable(expected);
    });
  });
});

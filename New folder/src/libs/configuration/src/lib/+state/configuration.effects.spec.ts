import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';

import * as ConfigurationActions from './configuration.actions';
import { ConfigurationEffects } from './configuration.effects';

describe('ConfigurationEffects', () => {
  let actions: Observable<Action>;
  let effects: ConfigurationEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ConfigurationEffects,
        provideMockActions(() => actions),
        provideMockStore(),
      ],
    });

    effects = TestBed.inject(ConfigurationEffects);
  });

  describe('init$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: ConfigurationActions.initConfiguration() });

      const expected = hot('-a-|', {
        a: ConfigurationActions.loadConfigurationSuccess({ configuration: [] }),
      });

      expect(effects.init$).toBeObservable(expected);
    });
  });
});

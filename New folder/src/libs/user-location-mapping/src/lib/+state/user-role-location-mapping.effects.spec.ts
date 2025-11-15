import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';

import * as UserRoleLocationMappingActions from './user-role-location-mapping.actions';
import { UserRoleLocationMappingEffects } from './user-role-location-mapping.effects';

describe('UserRoleLocationMappingEffects', () => {
  let actions: Observable<Action>;
  let effects: UserRoleLocationMappingEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        UserRoleLocationMappingEffects,
        provideMockActions(() => actions),
        provideMockStore(),
      ],
    });

    effects = TestBed.inject(UserRoleLocationMappingEffects);
  });

  describe('init$', () => {
    it('should work', () => {
      actions = hot('-a-|', {
        a: UserRoleLocationMappingActions.initUserRoleLocationMapping(),
      });

      const expected = hot('-a-|', {
        a: UserRoleLocationMappingActions.loadUserRoleLocationMappingSuccess({
          userRoleLocationMapping: [],
        }),
      });

      expect(effects.init$).toBeObservable(expected);
    });
  });
});

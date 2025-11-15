import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';

import * as UserReportActions from './user-report.actions';
import { UserReportEffects } from './user-report.effects';

describe('UserReportEffects', () => {
  let actions: Observable<Action>;
  let effects: UserReportEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        UserReportEffects,
        provideMockActions(() => actions),
        provideMockStore(),
      ],
    });

    effects = TestBed.inject(UserReportEffects);
  });

  describe('init$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: UserReportActions.initUserReport() });

      const expected = hot('-a-|', {
        a: UserReportActions.loadUserReportSuccess({ userReport: [] }),
      });

      expect(effects.init$).toBeObservable(expected);
    });
  });
});

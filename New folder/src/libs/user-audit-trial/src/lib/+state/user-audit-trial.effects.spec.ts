import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';

import * as UserAuditTrialActions from './user-audit-trial.actions';
import { UserAuditTrialEffects } from './user-audit-trial.effects';

describe('UserAuditTrialEffects', () => {
  let actions: Observable<Action>;
  let effects: UserAuditTrialEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        UserAuditTrialEffects,
        provideMockActions(() => actions),
        provideMockStore(),
      ],
    });

    effects = TestBed.inject(UserAuditTrialEffects);
  });

  describe('init$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: UserAuditTrialActions.initUserAuditTrial() });

      const expected = hot('-a-|', {
        a: UserAuditTrialActions.loadUserAuditTrialSuccess({
          userAuditTrial: [],
        }),
      });

      expect(effects.init$).toBeObservable(expected);
    });
  });
});

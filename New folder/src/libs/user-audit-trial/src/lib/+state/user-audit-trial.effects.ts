import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { switchMap, catchError, of } from 'rxjs';
import * as UserAuditTrialActions from './user-audit-trial.actions';
import * as UserAuditTrialFeature from './user-audit-trial.reducer';

@Injectable()
export class UserAuditTrialEffects {
  private actions$ = inject(Actions);

  init$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserAuditTrialActions.initUserAuditTrial),
      switchMap(() =>
        of(
          UserAuditTrialActions.loadUserAuditTrialSuccess({
            userAuditTrial: [],
          })
        )
      ),
      catchError((error) => {
        console.error('Error', error);
        return of(UserAuditTrialActions.loadUserAuditTrialFailure({ error }));
      })
    )
  );
}

import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { switchMap, catchError, of } from 'rxjs';
import * as UserReportActions from './user-report.actions';
import * as UserReportFeature from './user-report.reducer';

@Injectable()
export class UserReportEffects {
  private actions$ = inject(Actions);

  init$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserReportActions.initUserReport),
      switchMap(() =>
        of(UserReportActions.loadUserReportSuccess({ userReport: [] }))
      ),
      catchError((error) => {
        console.error('Error', error);
        return of(UserReportActions.loadUserReportFailure({ error }));
      })
    )
  );
}

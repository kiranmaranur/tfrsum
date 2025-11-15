import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { switchMap, catchError, of } from 'rxjs';
import * as MastersActions from './masters.actions';
import * as MastersFeature from './masters.reducer';

@Injectable()
export class MastersEffects {
  private actions$ = inject(Actions);

  init$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MastersActions.initMasters),
      switchMap(() => of(MastersActions.loadMastersSuccess({ masters: [] }))),
      catchError((error) => {
        console.error('Error', error);
        return of(MastersActions.loadMastersFailure({ error }));
      })
    )
  );
}

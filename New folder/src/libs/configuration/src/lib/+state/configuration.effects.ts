import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { switchMap, catchError, of } from 'rxjs';
import * as ConfigurationActions from './configuration.actions';
import * as ConfigurationFeature from './configuration.reducer';

@Injectable()
export class ConfigurationEffects {
  private actions$ = inject(Actions);

  init$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ConfigurationActions.initConfiguration),
      switchMap(() =>
        of(ConfigurationActions.loadConfigurationSuccess({ configuration: [] }))
      ),
      catchError((error) => {
        console.error('Error', error);
        return of(ConfigurationActions.loadConfigurationFailure({ error }));
      })
    )
  );
}

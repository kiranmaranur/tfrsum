import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { switchMap, catchError, of, mergeMap, map } from 'rxjs';
import * as RoleActions from './role.actions';
import * as RoleFeature from './role.reducer';
import { RoleService } from '../services/role.service';

@Injectable()
export class RoleEffects {
  constructor(private roleService:RoleService)
  {

  }
  
  private actions$ = inject(Actions);

  init$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RoleActions.initRole),
      switchMap(() => of(RoleActions.loadRoleSuccess({ role: [] }))),
      catchError((error) => {
        console.error('Error', error);
        return of(RoleActions.loadRoleFailure({ error }));
      })
    )
  );
  getAllRoles$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RoleActions.getAllRoles),
      mergeMap((action) =>
        this.roleService.GetAllRoles(action.payload).pipe(
          map((response: any) => {
            return RoleActions.getAllRoleSuccess({
              roleList: response.data.data.roleMasterList,
              count:response.data.data.count
            });
          }),
          catchError((error) => {
            return of(RoleActions.getAllRoleFailure({ error }));
          })
        )
      )
    )
  );
}


import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { switchMap, catchError, of, mergeMap, map } from 'rxjs';
import * as UsersActions from './users.actions';
import * as UsersFeature from './users.reducer';
import { UsersService } from '../services/users.service';
import { error } from 'console';

@Injectable()
export class UsersEffects {
  private actions$ = inject(Actions);

  init$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.initUsers),
      switchMap(() => of(UsersActions.loadUsersSuccess({ users: [] }))),
      catchError((error) => {
        console.error('Error', error);
        return of(UsersActions.loadUsersFailure({ error }));
      })
    )
  );
  getAllUsers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.getAllUsers),
      mergeMap((action) =>
        this.usersService.getAllUsers(action.userType).pipe(
          map((response: any) => {
            return UsersActions.getAllUsersSuccess({
              usersList: response.data.data.usersList,
              userDetailsCount:response.data.data.userDetailsCount
            });
          }),
          catchError((error) => {
            return of(UsersActions.getAllUsersFailure({ error }));
          })
        )
      )
    )
  );
  getAciveUsers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.getActiveUsers),
      mergeMap(() =>
        this.usersService.getAllUsers().pipe(
          map((response: any) => {
            return UsersActions.getActiveUsersSuccess({
              activeUsersList: response.data.data.usersList,
              userDetailsCount:response.data.data.userDetailsCount
            });
          }),
          catchError((error) => {
            return of(UsersActions.getActiveUsersFailure({ error }));
          })
        )
      )
    )
  );

  getUsersPendingDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.getUserDetailsPendingList),
      mergeMap(() =>
        this.usersService.getActionPendingUserDetailsList().pipe(
          map((rseponse: any) => {
            return UsersActions.getUserDetailsPendingListSuccess({
              userDetailsPending: rseponse.data.data.userDetailsPendingList,
              userDetailsCount:rseponse.data.data.userDetailsCount
            });
          }),
          catchError((error) => {
            return of(UsersActions.getUserDetailsPendingListFailure({ error }));
          })
        )
      )
    )
  );

  userDetailsHistoryAudit$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.getUserDetailsAuditList),
      mergeMap((action) =>
        this.usersService.getUserDetailsHistoryAudit(action.userType).pipe(
          map((response: any) => {
            return UsersActions.getUserDetailsAuditListSuccess({
              userDetailsAuditList: response.data.data.userDetailsAuditList,
              userDetailsCount:response.data.data.userDetailsCount
            });
          }),
          catchError((error) => {
            return of(UsersActions.getUserDetailsAuditListFailure({ error }));
          })
        )
      )
    )
  );

  constructor(private usersService: UsersService) {}
}

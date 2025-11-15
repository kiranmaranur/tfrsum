import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { switchMap, catchError, of, mergeMap, map } from 'rxjs';
import * as UsersActions from './user-list.actions';
import { RoleService } from '../services/role.service';
import { NzNotificationService } from 'ng-zorro-antd/notification';

@Injectable()
export class UserListEffects {
  constructor(private roleService:RoleService,private nzNotificationSerivce:NzNotificationService)
  {

  }
  
  private actions$ = inject(Actions);

  init$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.initUserList),
      switchMap(() => of(UsersActions.loadUserListSuccess({ userList: [] }))),
      catchError((error) => {
        console.error('Error', error);
        return of(UsersActions.loadUserListFailure({ error }));
      })
    )
  );
    getAllUserList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.getAllAwatingCheckerApprovalData),
      mergeMap((action) =>
        this.roleService.GetActionPendingUserRolesList(action.payload).pipe(
          map((response: any) => {
            const userRolesPendingList =response.data.data.userRolesPendingList
            if(response.responseStatus.status === 'failed'){
              this.nzNotificationSerivce.remove();
              this.nzNotificationSerivce.info('Information',response.responseStatus.message)
            }
            return UsersActions.getAllAwatingCheckerApprovalDataSuccess({
              userList: response.data.data.userRolesPendingList,
              count:response.data.data.count
            });
          }),
          catchError((error) => {
            return of(UsersActions.getAllAwatingCheckerApprovalDataFailure({ error }));
          })
        )
      )
    )
  );
}


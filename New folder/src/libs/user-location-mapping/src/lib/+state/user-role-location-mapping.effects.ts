import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { switchMap, catchError, of, mergeMap, map } from 'rxjs';
import * as UserRoleLocationMappingActions from './user-role-location-mapping.actions';
import * as UserRoleLocationMappingFeature from './user-role-location-mapping.reducer';
import { UserRoleLocationMappingService } from '../services/user-role-location-mapping.service';
import { NzNotificationService } from 'ng-zorro-antd/notification';

@Injectable()
export class UserRoleLocationMappingEffects {
  private actions$ = inject(Actions);
  private userRoleMappingService= inject(UserRoleLocationMappingService)
  constructor(private notification: NzNotificationService
  ){

  }

loadUserRole$ =createEffect(()=>
  this.actions$.pipe(
    ofType(UserRoleLocationMappingActions.loadUserRole),
    mergeMap((action)=>
    this.userRoleMappingService.getUserDetailsForMapping(action.payload).pipe(
      map((response:any)=>{
        if (response.responseStatus.status === 'failed' && response.responseStatus.message !=='Session Expired.') {
          this.notification.remove();
          this.notification.error('Error', response.responseStatus.message);
          return UserRoleLocationMappingActions.loadUserRoleFailure({
            error: response.responseStatus.message,
          });
        }
        if (response.responseStatus.status === 'success') {
          this.notification.remove();
          this.notification.success('Success',response.responseStatus.message
            );
        }
        return UserRoleLocationMappingActions.loadUserRoleSuccess({userRoleLocationMappingDTO:response.data.data,userDetailsCount:response.data.data.awitingList})

      }
    ),
    catchError((error)=>{
      return of(UserRoleLocationMappingActions.loadUserRoleFailure({error}));
    })
    ))
  )
);


loadPendingUserRole$ =createEffect(()=>
  this.actions$.pipe(
    ofType(UserRoleLocationMappingActions.loadPendingUser),
    mergeMap((action)=>
    this.userRoleMappingService.getUserDetailsForMapping(action.payload).pipe(
      map((response:any)=>{
        if (response.responseStatus.status === 'failed' && response.responseStatus.message !=='Session Expired.') {
          if(response.data.data.mappingDataList.length < 1){
            this.notification.remove();
          this.notification.info('Information', response.responseStatus.message);
          }else{
            this.notification.remove();
          this.notification.error('Error', response.responseStatus.message);
          }
          
          return UserRoleLocationMappingActions.loadPendingUserFailure({
            error: response.responseStatus.message,
          });
        }
        if (response.responseStatus.status === 'success') {
          this.notification.remove();
          this.notification.success('Success',response.responseStatus.message
            );
        }
        return UserRoleLocationMappingActions.loadPendingUserSuccess({userRoleLocationMappingDTO:response.data.data})

      }
    ),
    catchError((error)=>{
      return of(UserRoleLocationMappingActions.loadPendingUserFailure({error}));
    })
    ))
  )
);

}

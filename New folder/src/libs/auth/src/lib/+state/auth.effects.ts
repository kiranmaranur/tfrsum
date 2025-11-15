import { Injectable, ViewChild, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import {
  switchMap,
  catchError,
  of,
  mergeMap,
  map,
  exhaustMap,
  tap,
} from 'rxjs';
import * as AuthActions from './auth.actions';
import * as AuthFeature from './auth.reducer';
import { AuthService } from '../services/auth/auth.service';
import { Router } from '@angular/router';
import { NzMessageService } from 'ng-zorro-antd/message';
import { Store } from '@ngrx/store';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { NzModalRef, NzModalService } from 'ng-zorro-antd/modal';
import { LoginComponent } from '../login/login.component';
import { UpdatePassComponent } from '../component/update-password/update-pass.component';
import { ConfigService } from '../services/configSetting/config.service';


@Injectable()
export class AuthEffects {
    // @ViewChild('loginComp') loginComponent!: LoginComponent;
  private actions$ = inject(Actions);
  loginConfig: any
   
  init$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.initAuth),
      switchMap(() =>{
        this._router.navigate(['/']);
        return of(AuthActions.loadAuthSuccess({ auth: [] }))}),
      catchError((error) => {
        console.error('Error', error);
        return of(AuthActions.loadAuthFailure({ error }));
      })
    )
  );

  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.login),
      switchMap((request) =>
        this._authService.validateLogin(request.loginData).pipe(
          map((responseDto: any) => {
            if (responseDto.responseStatus.status === 'failed') {
              if(responseDto.responseStatus.statusCode === '502'){
                this._notification.remove();
              this._notification.info(
                'Information',
                responseDto.responseStatus.message
              );
              }else{
                 this._notification.remove();
              this._notification.error(
                'Error',
                responseDto.responseStatus.message
              );
              }

             
              return AuthActions.loginFailure({
              error:responseDto.responseStatus.message
            });
            }else if(this.loginConfig.isUmOnLdap === 'N' && this.loginConfig.isUmOnSaml === false && responseDto.data.data.forcePwdChange && responseDto.data.data.forcePwdChange === 1){
              const modalRef: NzModalRef = this._modal.create({
                nzContent: UpdatePassComponent,
                nzTitle: 'Update Your Password',
                nzOkText: 'Proceed',
                nzWidth: '25%',
                nzCancelText: null,
                nzMaskClosable:false,
                nzOnOk: () => {
                  const componentInstance =
                    modalRef.getContentComponent() as UpdatePassComponent;
                  if (componentInstance.setPassword.valid && componentInstance.isAllValid()) {
                    componentInstance.changePassword();
                    // modalRef.close();
                    return true;
                  } else {
                    // this.submitted = true;
                    Object.values(componentInstance.setPassword.controls).forEach(
                      (control) => {
                        if (control.invalid) {
                          control.markAsDirty();
                          control.updateValueAndValidity({ onlySelf: true });
                        }
                      }
                    );
                    return false;
                  }
                },
              });
            


            }
           else if (responseDto.responseStatus.status === 'success') {
              this._notification.remove();
              this._message.remove();
              this._message.success(responseDto.responseStatus.message);
              const lastLoginTime = responseDto.data.data.lastLoginDateTime;
              this._store.dispatch(
                AuthActions.setLastLoginDateTime({
                  lastLoginTime: lastLoginTime,
                })
              );
              this._store.dispatch(
                AuthActions.setCurrentRole({
                  currentRole: responseDto.userInfo?.userRole,
                })
              );
              this._store.dispatch(
                AuthActions.setClientName({
                  clientName: responseDto.data.data.clientName,
                })
              );
      
            }
            return AuthActions.loginSuccess({
              authData: responseDto.data,
            });
          }),
          catchError((error: { message: any }) => {
            return of(
              AuthActions.loginFailure({
                error: error.message,
              })
            );
          })
        )
      )
    )
  );

  // loginRedirect$ = createEffect(
  //   () =>
  //     this.actions$.pipe(
  //       ofType(AuthActions.loginSuccess),
  //       tap((action) => {
  //         const response = action.authData.data.forcePwdChange;
  //         if(response === 0)
  //         // this._router.navigate(['/users']);
  //       console.log('')
  //       })
  //     ),
  //   { dispatch: false }
  // );

  azureLogin$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.azureLogin),
      switchMap((request) =>
        this._authService.loginAzure(request.loginData).pipe(
          map((responseDto: any) => {
            if (responseDto.responseStatus.status === 'failed') {
              this._notification.remove();
              this._notification.error(
                'Error',
                responseDto.responseStatus.message
              );
            } else if(responseDto.data.forcePwdChange && responseDto.data.forcePwdChange === 1){
              const modalRef: NzModalRef = this._modal.create({
                nzContent: UpdatePassComponent,
                nzTitle: 'Update Your Password',
                nzOkText: 'Proceed',
                nzWidth: '25%',
                nzCancelText: null,
                nzOnOk: () => {
                  const componentInstance =
                    modalRef.getContentComponent() as UpdatePassComponent;
                  if (componentInstance.setPassword.valid) {
                    componentInstance.changePassword();
                    // modalRef.close();
                    return true;
                  } else {
                    // this.submitted = true;
                    Object.values(componentInstance.setPassword.controls).forEach(
                      (control) => {
                        if (control.invalid) {
                          control.markAsDirty();
                          control.updateValueAndValidity({ onlySelf: true });
                        }
                      }
                    );
                    return false;
                  }
                },
              });
            }

            else if (responseDto.responseStatus.status === 'success') {
              this._message.success(responseDto.responseStatus.message);
              const lastLoginTime = responseDto.data.lastLoginDateTime;
              this._store.dispatch(
                AuthActions.setLastLoginDateTime({
                  lastLoginTime: lastLoginTime,
                })
              );
              this._store.dispatch(
                AuthActions.setCurrentRole({
                  currentRole: responseDto.userInfo?.userRole,
                })
              );
              this._store.dispatch(
                AuthActions.setClientName({
                  clientName: responseDto.data.data.clientName,
                })
              );
                  // this._router.navigate(['/users']);
            }
            const empId = responseDto.data.empId;
            const userInfo = {...responseDto.userInfo, empId: empId,tabList : responseDto.data?.tabList}
            const response = {...responseDto, userInfo: userInfo}
            return AuthActions.loginSuccess({
              authData: responseDto.data,
            });
          }),
          catchError((error: { message: any }) => {
            return of(
              AuthActions.loginFailure({
                error: error.message,
              })
            );
          })
        )
      )
    )
  );

  

  logout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.logout),
      mergeMap(() =>
        this._authService.logout().pipe(
          map((response: any) => {
            this._message.remove();
            this._message.success(response.responseStatus.message);
            this._store.dispatch(AuthActions.initAuth());
            this._notification.remove();
            this._modal.closeAll();
            return AuthActions.logoutSuccess();
          }),
          catchError((error) => of(AuthActions.logoutFailure({ error })))
        )
      )
    )
  );

  logoutRedirect$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.logoutSuccess),
        tap(() => {
          this._modal.closeAll();
          this._router.navigate(['/']);
        })
      ),
    { dispatch: false }
  );

  resetSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.resetSession),
      mergeMap(() =>
        this._authService.updateMyLastAccessTime().pipe(
          map(() => AuthActions.resetSessionSuccess()),
          catchError((error) => of(AuthActions.resetSessionFailure({ error })))
        )
      )
    )
  );
  

  constructor(
    private _authService: AuthService,
    private _router: Router,
    private _message: NzMessageService,
    private _store: Store,
    private _notification: NzNotificationService,
    private _modal: NzModalService,
    private appConfig: ConfigService,
  ) {
    this.loginConfig = {
    isUmOnLdap: this.appConfig.get('isLdapServiceCall'),
    isUmOnSaml: this.appConfig.get('isSamlConfigured'),
  };
  }
}

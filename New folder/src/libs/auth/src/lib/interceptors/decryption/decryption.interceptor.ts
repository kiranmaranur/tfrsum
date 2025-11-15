import { Inject, Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpHandler,
  HttpRequest,
  HttpEvent,
  HttpResponse,
} from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { EncryptionService } from '../../services/encryption/encryption.service';
import { Response } from '../../+state/auth.models';
import { Store } from '@ngrx/store';
import * as authActions from '../../+state/auth.actions';
import { AuthService } from '../../services/auth/auth.service';
import { NzModalService } from 'ng-zorro-antd/modal';
import { Router } from '@angular/router';
import { LoaderService } from '@shared';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { ConfigService } from '../../services/configSetting/config.service';
import { Idle } from '@ng-idle/core';
// import { LoaderService } from '';

@Injectable()
export class DecryptionInterceptor implements HttpInterceptor {
  constructor(
    private encryptService: EncryptionService,
    private store: Store,
    private authService: AuthService,
    private _modal : NzModalService,
    private _router : Router,
    private _idle: Idle,
    private _notification : NzNotificationService,
    private appConfig: ConfigService,
    @Inject(LoaderService) private loaderService: LoaderService,
  ) {}

  intercept(
    req: HttpRequest<any>,
    next: HttpHandler,
  ): Observable<HttpEvent<Response>> {
    this.loaderService.show()
    return next.handle(req).pipe(
      map((event) => {
        if (event instanceof HttpResponse) {
          if (this.appConfig.get('isResponseEncrypted') === true) {
                const rawData = JSON.parse(
                this.encryptService.decryptApiResponse(event.body)
              );
                const decryptedData = {
                  data: {
                    data: rawData.data || {},
                    userInfo: rawData.userInfo || {},
                    responseStatus: rawData.responseStatus || {}
                  },
                  userInfo: rawData.userInfo || {},
                  responseStatus: rawData.responseStatus || {}
                };
                Object.assign(event.body, decryptedData); 
                }else{
                  event.body.data = JSON.parse(
                          this.encryptService.decryptApiResponse(event.body),
                        );
                }
          
            this.loaderService.hide()
            let userInfo = event.body?.userInfo;
            // if(event.body.data.data.forcePwdChange !== 1){
            //  this.store.dispatch(authActions.setUserInfo({ userInfo: userInfo }));
            // }
            this.store.dispatch(authActions.setUserInfo({ userInfo: userInfo }));
            const browserToken = event.body?.data?.browserToken || ""
            this.store.dispatch(authActions.setBrowserToken({browserToken : browserToken}))
            // console.log("Response :::::::>>>>>>>", event.body?.data);

          if (event.body?.data?.data?.sessionTimeOut) {
            this.authService.configureSessionTimeOut(event.body.data.data.sessionTimeOut); 
          }
          if(event.body?.responseStatus?.statusCode==="500"){
            this._notification.remove();
            this._notification.error('Error',event.body?.responseStatus?.message,{ nzDuration: 10000,});
            this._router.navigate(['/login']);
          }

          if(event.body?.responseStatus?.statusCode==="666" && event.body?.responseStatus?.status==="failed" && event.body?.responseStatus?.message === 'Session Expired.' || event.body?.responseStatus?.statusCode==="999" && event.body?.responseStatus?.message === 'Session Expired.'){
            this._notification.remove();
            this._idle.stop();
            this._modal.confirm({
              nzTitle: event.body?.responseStatus?.message,
              nzContent: '',
              nzCancelText: null,
              nzOnOk: () => {
                this.store.dispatch(authActions.initAuth());
                this._notification.remove()
                this._modal.closeAll()
                // this._idle.stop();
                this._router.navigate(['/']);
              }
            });

          }
        }
        return event;
      }),
    );
  }
}

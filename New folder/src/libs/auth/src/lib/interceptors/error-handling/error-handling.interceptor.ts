import {
  HttpEvent,
  HttpInterceptor,
  HttpHandler,
  HttpRequest,
  HttpErrorResponse,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { Observable, catchError, finalize, throwError } from 'rxjs';
import * as authActions from '../../+state/auth.actions';
import { Router } from '@angular/router';
import { NzModalService } from 'ng-zorro-antd/modal';
@Injectable()
export class errorHandlingInterceptor implements HttpInterceptor {
  constructor(
    private store: Store,
    private notification: NzNotificationService, // Inject the notification service
    private router: Router,
    private modal: NzModalService,
  ) {}

  intercept(
    req: HttpRequest<any>,
    next: HttpHandler,
  ): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        this.modal.closeAll();
        let errorMsg = 'An unknown error occurred!';
        if (error.error instanceof ErrorEvent) {
          this.modal.closeAll();
          errorMsg = `Error: ${error.message}`;
        } else {
          this.modal.closeAll();
          errorMsg = `${error.error.message}`;
          switch (`${error.status}`) {
            case '0':
              this.modal.closeAll();
              this.notification.remove();
              this.notification.error('Server error', 'Could not process the request. Please reload the page and try again', { nzDuration: 10000 });
              this.router.navigate(['/login']);
              break;
            case '400':
              this.modal.closeAll();
              this.notification.remove();
              this.notification.error('Server error', errorMsg, { nzDuration: 10000 });
              this.router.navigate(['/login']);
              break;
            case '404':
              this.modal.closeAll();
              this.notification.remove();
              this.notification.error(
                'Server error',
                'Server Not Found. Kindly contact to your System Administrator',
                { nzDuration: 10000 },
              );
              this.router.navigate(['/login']);
              break;
            case '500':
              this.modal.closeAll();
              if (error.error.statusCode == 400) {
                this.notification.remove();
                this.notification.error('Server error', errorMsg, {
                  nzDuration: 10000,
                });
                this.router.navigate(['/login']);
              } else {
              //   const userInfo = error.error.userInfo;
              //  this.store.dispatch(authActions.setUserInfo({ userInfo: userInfo }));
                // this.store.dispatch(authActions.setAccessToken({ accessToken }));
                this.modal.closeAll();
                this.notification.remove();
                this.notification.error('Server error', errorMsg, {nzDuration: 10000 });
              }
              break;
            default:
              // const userInfo = error.error.userInfo;
              //  this.store.dispatch(authActions.setUserInfo({ userInfo: userInfo }));

              // this.store.dispatch(authActions.setAccessToken({ accessToken }));
              this.modal.closeAll();
              this.notification.remove();
              this.notification.error('Server error', errorMsg, { nzDuration: 10000 });
          }
        }
        return throwError(() => error);
      }),
    );
  }
}

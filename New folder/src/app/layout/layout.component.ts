import {
  ChangeDetectorRef,
  Component,
  HostListener,
  Inject,
  OnInit,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import {
  AuthService,
  logout,
  resetSession,
  selectClientName,
  selectCurrentRole,
  selectLastLoginTime,
  selectUser,
  selectUserData,
  selectUserRole,
  setCurrentRole,
  setUserInfo,
  UserInfo,
} from '@auth';
import { Store } from '@ngrx/store';
import { map, Observable, take, tap } from 'rxjs';
import dayjs from 'dayjs';
import { DOCUMENT } from '@angular/common';
import { Router } from '@angular/router';
import { NzModalRef, NzModalService } from 'ng-zorro-antd/modal';
import { UpdatePasswordComponent } from './update-password/update-password.component';
import { ProfileInformationComponent } from './profile-information/profile-information.component';
import { UpdateRoleComponent } from './update-role/update-role.component';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { LoaderService, ThemeHelper } from '@shared';
import { Idle } from '@ng-idle/core';
import { ConfigService } from 'src/libs/auth/src/lib/services/configSetting/config.service';

@Component({
  selector: 'app-layout',
  standalone: false,
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.less'],
})
export class LayoutComponent implements OnInit {
  submitted = false;
  modalRef: NzModalRef | null = null;
  lastLoginTimeAndDate!: string;
  userInfo$!: Observable<UserInfo[]>;
  userRole$!: Observable<string | null>;
  rolesList: string[] = [];
  userInfo!: UserInfo | null;
  appVersion = '';
  userRole = '';
  isTango : string | undefined = ''
  current_year = dayjs().year();
  bgColor = '#ccc';
  currentDefaultRole = '';
  countdown!: number;
  progressPercent!: number;
  idleModalRef!: NzModalRef | null;
  @ViewChild('idleModal') idleModal!: TemplateRef<any>;
  globalLoading$: Observable<boolean> | undefined;
  globalLoading = false;
  apiUrl = ''
  loginConfig : any;
  clientName : any;

  @HostListener('window:beforeunload', ['$event'])
  beforeunloadHandler(event: Event) {
    this._store.dispatch(logout());
  }
  ngOnInit(): void {
    this.userRole$ = this._store.select(selectCurrentRole);
    this.userRole$.subscribe((role) => {
      if (role) {
        this.bgColor = ThemeHelper.getAvatarColor(role);
      }
    });

    this.userInfo$ = this._store
      .select(selectUser)
      .pipe(map((data) => (Array.isArray(data) ? data : data ? [data] : [])));

    this._store.select(selectUser).pipe(map((data) => (this.userInfo = data)));
    this._store.select(selectUserRole).subscribe((uRole) => {
      this.currentDefaultRole = uRole || '';
    });

    this._idle.onIdleStart.subscribe(() => {
      // console.log('Idle started');
    });

    // Listen to timeout countdown
    this._idle.onTimeoutWarning.subscribe((count) => {
      // this.countdown = count;
      // this.progressPercent = (count / 120) * 100;
      if (!this.idleModalRef) {
        this.showIdleModal(count);
      }
    });

    // Handle timeout
    this._idle.onTimeout.pipe(take(1)).subscribe(() => {
      // console.log('Session expired');
      this.idleLogout();
      clearInterval(this.interval);
    });

    this._store.select(selectClientName).pipe(take(1)).subscribe(name => {
      this.clientName = name;
    });
    
  }
  


  logout(e: Event) {
    e.preventDefault();
    this._modal.confirm({
      nzTitle: 'Logout',
      nzContent: 'Are you sure you want to logout?',
      nzOkText: 'Yes',
      nzOkType: 'primary',
      nzOnOk: () => {
        this._idle.stop();
        this._store.dispatch(logout());
        // this.router.navigate(['/auth']);
      },
      nzCancelText: 'No',
    });
  }

  idleLogout() {
    clearInterval(this.interval);
    // console.log('Logout through Idle Session');
    this._idle.stop(); // Stop idle timer
    this._store.dispatch(logout());
    if (this.idleModalRef) {
      this.idleModalRef.close();
    }
  }

  resetPassword(event: Event) {
    event.preventDefault();
    const modalRef: NzModalRef = this._modal.create({
      nzContent: UpdatePasswordComponent,
      nzTitle: 'Change Password',
      nzOkText: 'Proceed',
      nzWidth: '25%',
      nzCancelText: null,
      nzMaskClosable: false,
      nzOnOk: () => {
        const componentInstance =
          modalRef.getContentComponent() as UpdatePasswordComponent;
        if (componentInstance.setPassword.valid) {
          componentInstance.changePassword();
          // modalRef.close();
          return true;
        } else {
          this.submitted = true;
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

  showProfile($event: MouseEvent) {
    event?.preventDefault();

    const modal: NzModalRef = this._modal.create({
      nzTitle: 'Update Pofile',
      nzWidth: '25%',
      nzContent: ProfileInformationComponent,
      nzOkText: 'Update',
      nzCancelText: 'Cancel',
      nzOnOk: () => {
        const componentInstance =
          modal.getContentComponent() as ProfileInformationComponent;

        if (componentInstance.prfFrm.valid) {
          const newMobileNo = componentInstance.prfFrm.get('mbNO')?.value;
          if (newMobileNo !== componentInstance.initialMobileNo) {
            componentInstance.onUpdate();
            return true;
          } else {
            componentInstance.notifictaion.error(
              'Error',
              'Mobile Number should not be same'
            );
            return false;
          }
        } else {
          Object.values(componentInstance.prfFrm.controls).forEach(
            (control) => {
              if (control.invalid) {
                control.markAsDirty();
                control.updateValueAndValidity({ onlySelf: true });
              }
            }
          );

          // componentInstance.notifictaion.error(
          //   'Error',
          //   'Please fill in all required fields.'
          // );
          return false;
        }
      },
      nzOnCancel: () => {
        modal.close();
      },
    });
  }

  switchUserRole(e: Event) {
    e.preventDefault();
    const modalRef: NzModalRef = this._modal.create({
      nzContent: UpdateRoleComponent,
      nzTitle: 'Set Your Default Role',
      nzOkText: 'Update Role',
      nzWidth: '25%',
      nzCancelText: 'cancel',
      nzOnOk: () => {
        const componentInstance =
          modalRef.getContentComponent() as UpdateRoleComponent;
        if (componentInstance.changeRole.valid) {
          const role = componentInstance.changeRole.get('newRole')?.value;
          if (role === this.currentDefaultRole) {
            this._notification.error('Error', 'Plese Select Any Role.');
            return false;
          }
          if (role !== this.currentDefaultRole) {
            const data = {
              role: componentInstance.changeRole.get('newRole')?.value,
              action: 'save',
            };
            console.log('Update clicked');
          } else {
            this._notification.error('Error', 'Plese Select Any Role.');
          }
          return true;
        } else {
          Object.values(componentInstance.changeRole.controls).forEach(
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
      nzOnCancel: () => {
        const componentInstance =
          modalRef.getContentComponent() as UpdateRoleComponent;
        componentInstance.changeRole.reset();
        modalRef.close();
      },
    });
  }

  changeCurrentRole(e: Event, role: string) {
    e.preventDefault();
    let currentRole = '';
    this.userRole$.subscribe((role) => (currentRole = role || ''));
    const data = {
      newCurrentRole: role,
    };
    this._service.switchUserRole(data, currentRole).subscribe((res: any) => {
      if (res.responseStatus && res.responseStatus.status === 'success') {
        let userInfo = res.userInfo;
        userInfo = { ...userInfo, currentRole: role, userRole: role };
        this._store.dispatch(setUserInfo({ userInfo: userInfo }));

        this._store.dispatch(
          setCurrentRole({
            currentRole: role,
          })
        );

        switch (role) {
          case 'TZ_UM-ADMIN':
            this._router.navigate(['/admin/configuration']);
            break;

          default:
            this._router.navigate(['/swift-libraries']);
            break;
        }
      }
    });
  }

  showIdleModal(count: number) {
    this.idleModalRef = this._modal.create({
      nzTitle: 'Information',
      nzWidth: '40%',
      nzContent: this.idleModal,
      nzOkText: 'Keep Me Sign In',
      nzCancelText: 'Logout',
      nzMaskClosable: false,
      nzClosable: false,
      nzOnOk: () => this.onResetSession(),
      nzOnCancel: () => this.idleLogout(),
    });
    this.setModalTimer();
  }
  interval: any;
  closeModalTimer() {
    clearInterval(this.interval);
  }
  setModalTimer() {
    this.countdown = 120;
    this.interval = setInterval(() => {
      if (this.countdown > 0) {
        this.countdown--;
        this.progressPercent = (this.countdown / 120) * 100;
      } else {
        this.closeModalTimer();
        this.idleLogout();
      }
    }, 1000);
  }

  formatCountdown = (): string => {
    return `${this.countdown} Sec`;
  };

  onResetSession() {
    this._idle.watch();
    this.closeModalTimer();
    this._store.dispatch(resetSession());
    if (this.idleModalRef) {
      this.idleModalRef.close();
      this.idleModalRef = null;
    }
  }

  constructor(
    private _store: Store,
    @Inject(DOCUMENT) private document: Document,
    private _service: AuthService,
    private _router: Router,
    private _modal: NzModalService,
    private _notification: NzNotificationService,
    private _idle: Idle,
    private appConfig: ConfigService,
    private _loaderService: LoaderService,
    private _cdr: ChangeDetectorRef
  ) {
    
    this.document.body.classList.remove('page-login');

    const umMode = this.appConfig.get('mode')
    this.apiUrl = this.appConfig.get('apiBaseUrl')
    this.isTango = process.env['TZ_UM_TANGO']
    const umVersion = process.env['TZ_UM_VERSION'] === undefined ? '' : process.env['TZ_UM_VERSION']
    this.appVersion = umMode ==='prod' ? umVersion : `${umVersion} (${umMode})`;

    this._store.select(selectUserData).subscribe((userData) => {
      this.rolesList = userData?.userRoles.split(',') || [];
    });
    this.globalLoading$ = this._loaderService.globalLoading$;

    this._loaderService.globalLoading$.subscribe((loading) => {
      this.globalLoading = loading;
    });

    this._store.select(selectLastLoginTime).subscribe((lastLoginTime: any) => {
      if (lastLoginTime) {
        this.lastLoginTimeAndDate = lastLoginTime
        // const isAmOrPm = lastLoginTime.split(' ')[2];
        // const [day, month, yearAndTime] = lastLoginTime.split('-');
        // const [year, time] = yearAndTime.split(' ');
        // const formattedDate = `${month}-${day}-${year} ${time}`;
        // this.lastLoginTimeAndDate = `${dayjs(
        //   formattedDate,
        //   'MM-DD-YYYY hh:mm A'
        // ).format('MMM D, YYYY, hh:mm A')}`;
      } else {
        this.lastLoginTimeAndDate = 'No login time available';
      }
    });
    this.loginConfig = {
    isUmOnLdap: this.appConfig.get('isLdapServiceCall'),
    isUmOnSaml: this.appConfig.get('isSamlConfigured'),
    }
  }
}

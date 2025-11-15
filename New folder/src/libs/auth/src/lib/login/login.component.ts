import { DOCUMENT } from '@angular/common';
import { Component, Inject, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { AuthService } from '../services/auth/auth.service';
import { LoginPayload, UserData, VerifyOtpPayload } from '../+state/auth.models';
import { select, Store } from '@ngrx/store';
import { initAuth, login, logout } from '../+state/auth.actions';
import { Observable } from 'rxjs';
import dayjs from 'dayjs';
import { selectAuthLoaded, selectUserData } from '../+state/auth.selectors';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { NzModalService } from 'ng-zorro-antd/modal';
import { ConfigService } from '../services/configSetting/config.service';
import { Router } from '@angular/router';
import { ResponseStatus } from './../+state/auth.models';

@Component({
  selector: 'lib-login',
  standalone: false,
  templateUrl: './login.component.html',
})
export class LoginComponent implements OnInit, OnChanges {
  current_year = dayjs().year();
  appVersion :any
  appName :any

  userLoginForm!: FormGroup;
  otpFrm!: FormGroup;
  isPasswordVisible = false;
  resetField = false;
  submitting$!: Observable<boolean>;
  submitting = false;
  userData$!:Observable<UserData | null>
  userData = []
  forcePwdChange! : number | undefined
  userRoles! : string | undefined
  loginConfig : any;
  isConfirmPassword = false;
  isNewPassword = false;
  isCurrentPassword = false;
  loginvisible = true;
  isSaml = false;
  isOtpEnabled = 'N';
  otpSize : number | undefined;
  showTimer = false;
  resendLink = false;
  otpTimer: any;
  IsTwoFactorEnabled!: number | undefined;
  IsEmail!: number | undefined;
  IsSms!: number | undefined;
  loginTrackerId!: number | undefined;
  otpDeliveryChannel: string | undefined;
  isUnifiedOtpEnabled: string | undefined;
  otpVerification = '';
  emailOtp = '';
  smsOtp = '';
  interval: any;
  timeLeft: any;

  setPassword = new FormGroup({
      currentPassword: new FormControl('',[Validators.required]),
      newPassword: new FormControl('', [Validators.required,Validators.minLength(8)]),
      confPassword: new FormControl('', [Validators.required]),
    },
    {
      validators: this.passwordsMatchValidator()
    }
  );
  ngOnInit(): void {
    this._modal.closeAll()
    this.userLoginForm = new FormGroup({
      userId: new FormControl('', [Validators.required]),
      password: new FormControl('', [Validators.required]),
    });
    this.otpFrm = new FormGroup({
    otpVerification: new FormControl('', [Validators.required]),
     emailOtp: new FormControl('', [Validators.required]),
      smsOtp: new FormControl('', [Validators.required]),
  });
    if(this.isSaml){
      this.userLoginForm.get('userId')?.disable()
      this.userLoginForm.get('password')?.disable()
    }else{
      this.userLoginForm.get('userId')?.enable()
      this.userLoginForm.get('password')?.enable()
    }

    this.submitting$ = this._store.pipe(select(selectAuthLoaded));
    this.userData$ =this._store.pipe(select(selectUserData));

    this.submitting$.subscribe((val) => {
      this.submitting = val;
    });
    
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['submitting'] && changes['submitting'].currentValue) {
      this.userLoginForm.disable();
    } else {
      this.userLoginForm.enable();
    }
  }

  userLogin(e: Event, status: string) {
    e.preventDefault();
    const loginData: LoginPayload = {
      appName: 'TFRS',
      browserToken: dayjs().format('YYYYMMDDHHmmss'),
      loginId: this.userLoginForm.get('userId')?.value,
      password: this.userLoginForm.get('password')?.value,
    };
    if (this.userLoginForm.valid) {
      if(this.isOtpEnabled==='N') {
        this._store.dispatch(login({ loginData }));
        this.userData$.subscribe((val) => {
        this.forcePwdChange = val?.forcePwdChange;
        this.userRoles = val?.userRoles;
        this.loginvisible = false;
        this.isOtpEnabled = val?.isOtpAuthEnable ?? 'N';
        this.otpSize = val?.otpSize;
        this.otpTimer = val?.otpExpireInSecondsInt;
        this.loginTrackerId = val?.loginTrackerId;
        this.IsTwoFactorEnabled = val?.IsTwoFactorEnabled;
        this.IsEmail = val?.IsEmail;
        this.IsSms = val?.IsSms;
        this.otpDeliveryChannel = val?.otpDeliveryChannel;
        this.isUnifiedOtpEnabled = val?.isUnifiedOtpEnabled;

        if ((this.isOtpEnabled==='N' || this.isOtpEnabled===undefined) && this.forcePwdChange != 1) {
          this.router.navigate(['/users']);
        }else{
          this.startTimer();
        }
      });

      }else{
        const data: VerifyOtpPayload = {
          loginTrackerId: this.loginTrackerId,
          isEmail: this.IsEmail,
          isSms: this.IsSms
        };

        if (this.isUnifiedOtpEnabled === 'Y') {
          data['otp'] = this.otpFrm.get('otpVerification')?.value;
        }else if(this.isUnifiedOtpEnabled =='N' && this.IsTwoFactorEnabled == 1 && (this.IsEmail == 1 || this.IsEmail == 2) && (this.IsSms == 1 || this.IsSms == 2)){
         data.emailOtp = this.otpFrm.get('emailOtp')?.value;
         data.smsOtp = this.otpFrm.get('smsOtp')?.value;
        }else {
          data.otp = this.otpFrm.get('otpVerification')?.value;
        }

        if (status !== 'login') {
          data.validateOtpFor = status;
        }

        this._authService.validateLoginOtp(data).subscribe((res:any) => {
          if(res.data.responseStatus.status === 'success') {
            if (res.data.data.actionFlag && res.data.data.actionFlag === 'logout') {
              this._store.dispatch(logout());
            }
            this.router.navigate(['/users']);
            }else{
              this._notification.remove();
              this._notification.error("Error",res.responseStatus.message)
              this.otpFrm.reset()
              // this._store.dispatch(logout());
            }
        })
      }
    }else{
      Object.values(this.userLoginForm.controls).forEach((control) => {
        if (control.invalid) {
          control.markAsDirty();
          control.updateValueAndValidity({ onlySelf: true });
        }
      });
    }
  }

  resendLoginOtp() {
    this._authService.resendLoginOtp({ loginTrackerId: this.loginTrackerId }).subscribe((response:any) => {
      if (response.data.responseStatus.status === 'success') {
        this.startTimer();
        this._notification.success('Success', response.data.responseStatus.message);
      }else{
        this._notification.error('Error', response.data.responseStatus.message);
        
      }
    });
  }

  changeCurrentTab(){
    this.isOtpEnabled= 'N';
    this._store.dispatch(initAuth());
  }

  startTimer() {
    this.resendLink = false;
    let seconds: number = this.otpTimer;
    let textSec: any = '0';
    if (seconds < 10) {
      textSec = '0' + seconds;
    } else {
      textSec = seconds;
    }
    this.timeLeft = textSec;
    this.showTimer = true;

    this.interval = setInterval(() => {
      seconds--;
      if (seconds < 10) {
        textSec = '0' + seconds;
      } else {
        textSec = seconds;
      }
      this.timeLeft = textSec;
      if (seconds == 0) {
        this.resendLink = true;
        this.showTimer = false;
        seconds = this.otpTimer;
        clearInterval(this.interval);
      }
    }, 1000);
  }

   onLoginWithSAML(){
    // this._samlService.login();

  }

  forgotPassword(e: Event) {
    // console.log('Forgot Password clicked...');
  }

  onUserIdInput(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    inputElement.value = inputElement.value.replace(/\s/g, '').toUpperCase();
  }



  passwordsMatchValidator(): ValidatorFn {
        return (control: AbstractControl): { [key: string]: boolean } | null => {
          if (!(control instanceof FormGroup)) {
            return null;
          }
          const newPassword = control.get('newPassword')?.value;
          const confirmPassword = control.get('confPassword')?.value;
          return newPassword === confirmPassword
            ? null
            : { passwordMismatch: true };
        };
      }

      get newPasswordControl(): AbstractControl {
        return this.setPassword.get('newPassword')!;
      }

      get confirmPasswordControl(): AbstractControl {
        return this.setPassword.get('confPassword')!;
      }

      get confirmPasswordValid(): boolean {
        return !this.setPassword.hasError('passwordMismatch');
      }

      isSpecialCharValid(): boolean {
        const value = this.newPasswordControl.value || '';
        return /[!#$&@]/.test(value);
      }

      isUppercaseValid(): boolean {
        const value = this.newPasswordControl.value || '';
        return /[A-Z]/.test(value);
      }

      isLowercaseValid(): boolean {
        const value = this.newPasswordControl.value || '';
        return /[a-z]/.test(value);
      }

      isNumericValid(): boolean {
        const value = this.newPasswordControl.value || '';
        return /\d/.test(value);
      }

      isMinLengthValid(): boolean {
        return this.newPasswordControl.value.length >= 8;
      }

      isNewPassValid(): boolean {
        const newPasswordValue = this.setPassword.get('newPassword')?.value || '';
        const currentPasswordValue = this.setPassword.get('currentPassword')?.value || '';
        return newPasswordValue !== currentPasswordValue;
      }

      ShowCurrentPassword(e:Event){
        e.preventDefault()
        this.isCurrentPassword = !this.isCurrentPassword
      }
      ShowNewPassword(e:Event){
        e.preventDefault()
        this.isNewPassword = !this.isNewPassword 
      }
      ShowConfirmPassword(e:Event){
        e.preventDefault()
        this.isConfirmPassword = !this.isConfirmPassword 
      }

      passwordValidation(e: Event) {
        const inputElement = e.target as HTMLInputElement;
        const value = inputElement?.value || '';
        const cleanedValue = value.replace(/[^a-zA-Z0-9!#$&@]/g, '');
        inputElement.value = cleanedValue;
      }
      

  constructor(
    private _authService: AuthService,
    private _store: Store,
    @Inject(DOCUMENT) private document: Document,
    private _notification: NzNotificationService,
    private _modal: NzModalService,
    private appConfig: ConfigService,
    private router: Router,
  ) {
    this.document.body.classList.add('page-login');
    this.appName = process.env['TZ_UM_NAME']
    this.appVersion =
    appConfig.get('mode') == 'prod'
      ? process.env['TZ_UM_VERSION']
      : process.env['TZ_UM_VERSION'] + ' (' + this.appConfig.get('mode') + ')';
    this.loginConfig = {
    isUmOnLdap: this.appConfig.get('isLdapServiceCall'),
    isUmOnSaml: this.appConfig.get('isSamlConfigured'),
  };
  this.isSaml =  this.appConfig.get('isSamlConfigured');
  }
}

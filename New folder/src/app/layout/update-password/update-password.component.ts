import { ChangeDetectorRef, Component, EventEmitter, Output } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, LoginPayload, selectUser, UserInfo } from '@auth';
import { Store } from '@ngrx/store';
import { Md5 } from 'md5-typescript';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { map, Observable } from 'rxjs';

@Component({
  selector: 'app-update-password',
  standalone: false,
  templateUrl: './update-password.component.html',
  styleUrl: './update-password.component.less',
})
export class UpdatePasswordComponent {
 
  @Output() submitData = new EventEmitter<LoginPayload>();
  resetPass = false;
  submitting = false;
  userInfo$!: Observable<UserInfo[]>;
  isConfirmPassword = false;
  isNewPassword = false;
  isCurrentPassword = false;
  showOtplogin = false;
  oneTimePassword = '';
  showTimer = false;
  timeLeft: any;
  resendLink = false;
  loginOtpTimer: any;
  interval: any;
  isVerifyEnabled = true;
  payload: any = {
    userId: '',
    password: '',
    otp: ''
  };
  userId: any;

    setPassword = new FormGroup({
      currentPassword: new FormControl('',[Validators.required]),
      newPassword: new FormControl('', [Validators.required,Validators.minLength(8)]),
      confPassword: new FormControl('', [Validators.required]),
    },
    {
      validators: this.passwordsMatchValidator()
    }
  );

  changePassword(){
    this.userInfo$ = this._store
    .select(selectUser)
    .pipe(map((data) => (Array.isArray(data) ? data : data ? [data] : [])));

    this._store.select(selectUser).subscribe((res) => {
    this.userId = res?.userId
  });
    const userId = this.userId;
    const currentPassword = this.setPassword.get('currentPassword')?.value;
    const newPassword = this.setPassword.get('newPassword')?.value;
    const data = {
      userId: userId,
      currentPassword: Md5.init(currentPassword),
      newPassword: Md5.init(newPassword),
    };
    this.submitting = true;
    this._service.changePasswordByUser(data).subscribe((res:any)=>{
      if (res.responseStatus.status === 'success') {
        this.submitting = false;
        this._notification.success('Success', res.responseStatus.message);
        this.setPassword.reset();
        this._router.navigate(['/'])
      }
      else if(res.responseStatus.status == 'failed'){
        this._notification.error('Error',res.responseStatus.message)
      }

    })
  }

  userLogin(e: Event, state: string) {
    e.preventDefault();
    if (this.setPassword.valid || state === 'resend') {
      this.submitData.emit(this.setPassword?.value as LoginPayload);
    } else {
      Object.values(this.setPassword.controls).forEach((control) => {
        if (!control.valid) {
          control.markAsDirty();
          control.updateValueAndValidity({ onlySelf: true });
        }
      });
    }
  }


    onOtpInput(event: Event) {
      const input = event.target as HTMLInputElement;
      const filteredValue = input.value.replace(/[^0-9]/g, '');
      input.value = filteredValue;
      this.payload.otp = input.value;
    }

    // onSubmit() {
    //   this.submitting = true;
    //   const userId = this.userId;
    //   const currentPassword = this.setPassword.get('currentPassword')?.value;
    //   const newPassword = this.setPassword.get('newPassword')?.value;

    //   if (this.setPassword.valid) {
    //     const data = {
    //       userId: userId,
    //       currentPassword: currentPassword,
    //       newPassword: newPassword,
    //     };
    //     this.showOtplogin = true;
    //     this._service.forgotPassword(data).subscribe((res: any) => {
    //       if (res.responseBody.status == 'success') {
    //         this._notification.success('Success', res.responseBody.message);
    //       }
    //       else if(res.responseBody.status == 'failed'){
    //         this._notification.error('Error',res.responseBody.message)
    //       }
    //     });
    //   } else {
    //     Object.values(this.setPassword.controls).forEach((control) => {
    //       if (!control.valid) {
    //         control.markAsDirty();
    //         control.updateValueAndValidity({ onlySelf: true });
    //       }
    //     });
    //   }
    // }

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
      isAllValid(): boolean {
    return (
      this.isMinLengthValid() && this.isUppercaseValid() && this.isLowercaseValid() && this.isNumericValid() &&
      this.isSpecialCharValid() && this.isNewPassValid() &&
      this.setPassword.get('newPassword')?.value !== this.setPassword.get('currentPassword')?.value
    );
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
          private _router: Router,
          private _service: AuthService,
          private _notification: NzNotificationService,
          private cdr: ChangeDetectorRef,
          private _store: Store
      ){
      
      }
}

import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import {
  AuthService,
  profileInfoPayload,
  selectUser,
  selectUserData,
  updateUserData,
  UserData,
} from '@auth';
import { Store } from '@ngrx/store';
import { mobileNumberMask, numberInputMask,  } from '@shared';
import { NzNotificationService } from 'ng-zorro-antd/notification';

@Component({
  selector: 'app-profile-information',
  standalone: false,
  templateUrl: './profile-information.component.html',
  styleUrl: './profile-information.component.less',
})
export class ProfileInformationComponent implements OnInit {
  prfFrm!: FormGroup;
  submitted = false;
  initialMobileNo = '';
  mobileNumberMask = mobileNumberMask
  userData!:UserData
  isTango : any
  constructor(
    private store: Store,
    private authService: AuthService,
    public notifictaion: NzNotificationService
  ) {
    this.prfFrm = new FormGroup({
      empId: new FormControl({ value: '', disabled: true }),
      userName: new FormControl({ value: '', disabled: true }),
      email: new FormControl({ value: '', disabled: true }),
      mbNO: new FormControl('', [Validators.required]),
    });
  }

  ngOnInit(): void {
    this.store.select(selectUser).subscribe((response: any) => {
      this.prfFrm.patchValue({
        userName: response.userName,
      });
    });

    this.store.select(selectUserData).subscribe((res: any) => {
      this.userData = res
      this.prfFrm.patchValue({
        empId: res.empId,
        email: res.emailId,
        mbNO: res.mobileNo,
      });
      this.initialMobileNo = res.mobileNo;
    });
    this.isTango = process.env['TZ_UM_TANGO']
  }

  onUpdate() {
    if (this.prfFrm.invalid) {
      this.submitted = true;
      return;
    }

    const newMobileNo = this.prfFrm.get('mbNO')?.value;

    const payload: profileInfoPayload = {
      newMobileNo: newMobileNo,
    };

    this.authService.profileInfoService(payload).subscribe(
      (response: any) => {
        if(response.responseStatus.status === 'success'){
          this.userData = {...this.userData , mobileNo: response.data.data.mobileNo}
          this.store.dispatch(updateUserData({userData:this.userData}))
          this.notifictaion.remove();
          this.notifictaion.success('Success', response.responseStatus.message);
        }
        // console.log(response);
      },
      (err: any) => {
        this.notifictaion.remove();
        this.notifictaion.error('Error', 'An unexpected error occurred.');
      }
    );
  }
}

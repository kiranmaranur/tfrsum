import { Component, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { ConfigurationService } from '../../services/configuration.service';
import { AuditResponseModel, ConstantList } from '../../+state/configuration.models';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { Subscription } from 'rxjs';
import { ConfigService } from 'src/libs/auth/src/lib/services/configSetting/config.service';

@Component({
  selector: 'lib-configuration',
  standalone: false,
  templateUrl: './configuration.component.html',
  styleUrl: './configuration.component.less',
})
export class ConfigurationComponent implements OnInit , OnDestroy {

  configForm!: FormGroup;
  constantList: Array<ConstantList> = new Array<ConstantList>();
  originalValues: { [key: string]: any } = {};
  getConfigSubscription!:Subscription;
  updateConfigSubscription!:Subscription;
  public isShowAuditModal:boolean=false;
  public userActionsTrackerList: Array<AuditResponseModel> = new Array<AuditResponseModel>();
  public getUserDetailsHistoryAuditMaker!:Subscription;
  constructor(private configurationService: ConfigurationService,
    public notifictaion: NzNotificationService,
    private appConfig: ConfigService
  ) {

  }
  ngOnDestroy(): void {
      this.getConfigSubscription?.unsubscribe();
      this.updateConfigSubscription?.unsubscribe();
      this.getUserDetailsHistoryAuditMaker?.unsubscribe();
  }

  ngOnInit(): void {
    this.configForm = new FormGroup({
      isUmAdminAutoChecker: new FormControl('0', ),
      ldapConfig: new FormControl(false,),
      clientName: new FormControl(''),
      dbName: new FormControl(''),
      // loginCredentials: new FormControl('0', [Validators.required]),
      maxFailedAttempts: new FormControl('', [Validators.required,Validators.min(1)]),
      sessionTimeOut: new FormControl('', [Validators.required,this.sessionTimeoutValidator,Validators.min(1)]),
      passwordExpiryDays: new FormControl('', [Validators.required, Validators.min(1)]),
      notifyPasswordExpiry: new FormControl('', [Validators.required,Validators.min(1),this.notifyPasswordExpiryValidator(),]),
    });

    this.LoadConfiguration();
    if(this.appConfig.get('isLdapServiceCall') === 'N'){
      this.configForm.get('ldapConfig')?.setValue(false)
      this.configForm.get('ldapConfig')?.disable()
    }else{
      this.configForm.get('ldapConfig')?.setValue(true)
      this.configForm.get('ldapConfig')?.disable()
    }
    this.configForm.get('passwordExpiryDays')?.valueChanges.subscribe(() => {
  this.configForm.get('notifyPasswordExpiry')?.updateValueAndValidity({ onlySelf: true });
});


  }
  sessionTimeoutValidator(control: AbstractControl): ValidationErrors | null {
  const value = Number(control.value);
  if (isNaN(value) || value <= 2) {
    return { sessionTimeoutInvalid: true };
  }
  return null;
}


notifyPasswordExpiryValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const form = control.parent;
    if (!form) return null;

    const notifyValue = Number(control.value);
    const passwordExpiryValue = Number(form.get('passwordExpiryDays')?.value);

    if (isNaN(notifyValue) || isNaN(passwordExpiryValue)) return null;

    if (notifyValue >= passwordExpiryValue) {
      return { passwordNotifyMismatch: true };
    }

    return null; // ✅ don't return {} or call setErrors
  };
}






  LoadConfiguration() {
    let payload = {
      browserToken: ''
    }

   this.getConfigSubscription=this.configurationService.GetConstantsConfigList(payload).subscribe((res: any) => {
      if (res.data?.data?.constantList.length > 0) {
        this.constantList = res.data.data.constantList;
        this.patchFormValues(this.constantList);
    this.configForm.get('clientName')?.disable()
    this.configForm.get('dbName')?.disable()


      }
    })
  }


  patchFormValues(constants: any[]): void {
   constants.forEach(item => {
    if (this.configForm.contains(item.constantName)) {
      let value = item.constantValue;

      // Convert Y/N to boolean for ldapConfig
      if (item.constantName === 'ldapConfig') {
        value = value === 'Y';
      }
      this.configForm.get(item.constantName)?.setValue(value);
      this.originalValues[item.constantName] = value;
    }
  });
  }

  UpdateConfig() {
    if (this.configForm.invalid) {
    Object.values(this.configForm.controls).forEach((control) => {
        if (control.invalid) {
          control.markAsDirty();
          control.updateValueAndValidity();
        }
      });
    }else{
      const changes:any = this.getChangedConstants();

    // console.log(changes);
    if (changes.length === 0) {
      this.notifictaion.remove();
      this.notifictaion.info("Information","No changes detected. Please modify the form before saving.");
      return;
    }
    changes.forEach((item:any) => {
    if (item.constantName === 'ldapConfig') {
      item.constantValue = item.constantValue == "true" ? 'Y' : 'N';
    }
  });
    let payload = {
      updateConstantsList: changes
    }
   this.updateConfigSubscription=this.configurationService.UpdateConstantsConfig(payload).subscribe((res:any)=>{
        if(res.responseStatus?.status=="success")
        {
          this.notifictaion.remove();
          this.notifictaion.success("Success",res.responseStatus.message);
            this.LoadConfiguration();
        }
    })

    }
  }

  getChangedConstants(): { constantName: string; constantValue: string }[] {
    const currentValues = this.configForm.value;
    const changedConstants: { constantName: string; constantValue: string }[] = [];

    Object.keys(currentValues).forEach(key => {
      const current = String(currentValues[key]).trim();
      const original = String(this.originalValues[key]).trim();

      if (current !== original) {
        changedConstants.push({
          constantName: key,
          constantValue: current
        });
      }
    });

    return changedConstants;
  }

  OpenAuditModal(){
      let payload={
        type: "configurationAudit"
      }
    this.getUserDetailsHistoryAuditMaker=this.configurationService.GetUserDetailsHistoryAuditMaker(payload).subscribe((res:any)=>{
       if(res.data.responseStatus.status === 'success'){
            if(res.data?.data?.UserActionsTrackerList.length>0){
                this.userActionsTrackerList=res.data.data.UserActionsTrackerList;
            }
            this.isShowAuditModal=true;

        }
        if(res.data.responseStatus.status === 'failed'){
          this.notifictaion.remove();
          this.notifictaion.info('Information',res.data.responseStatus.message)

      }

    })
  }

  CloseAuditModal()
  {
      this.isShowAuditModal=false;
      this.userActionsTrackerList=[];

  }
}

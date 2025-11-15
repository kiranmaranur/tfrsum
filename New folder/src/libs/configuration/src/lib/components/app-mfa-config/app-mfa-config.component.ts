import { Component, OnInit } from '@angular/core';
import { ConfigurationService } from '../../services/configuration.service';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { TwoFactorAuthDetailsList } from '../../+state/configuration.models';

@Component({
  selector: 'lib-app-mfa-config',
  standalone: false,
  templateUrl: './app-mfa-config.component.html',
  styleUrl: './app-mfa-config.component.less',
})
export class AppMfaConfigComponent implements OnInit {
  twoFactAuthDetails:any[] = [];
  originaltwoFactAuthDetails:any[] = [];
  auditList:any[] = [];
  pendingApprovalCount= '';
  userStatus = 'all';
  isShowAuditModal = false;

  listOfColumn = [
    {
      title: 'APPLICATION NAME',
      compare: (a: TwoFactorAuthDetailsList, b: TwoFactorAuthDetailsList) => a.appName.localeCompare(b.appName),
      priority: false
    }
  ];

  ngOnInit(): void {
    this.getAppList();
  }

  getAppList(){
    const data = {
      searchType : ''
    }
    // this.notification.remove();
    this.service.getTwoFactorAuthDetails(data).subscribe((response:any) => {
      if(response.responseStatus.status === 'success') {
        this.twoFactAuthDetails = [...response.data.data.twoFactorAuthDetailsList];
        this.originaltwoFactAuthDetails = JSON.parse(JSON.stringify( this.twoFactAuthDetails));
        this.pendingApprovalCount = response.data.data.pendingCount;
      }else{
        this.notification.error('Error', response.responseStatus.message);
      }
    })
  }

  getCheckerApprovalCount(){
    this.userStatus = "pending";
    this.getPendingList();
  }

  getPendingList(){
    const data = {
      searchType : 'AwaitingChecker'
    }
    this.notification.remove();
    this.service.getTwoFactorAuthDetails(data).subscribe((response:any) => {
      if(response.responseStatus.status === 'success') {
        if(response.responseStatus.message == 'No Record Found') {
          this.notification.info('Information', response.responseStatus.message);
        }else{
          this.notification.success('Success', response.responseStatus.message);
        }
        this.twoFactAuthDetails = [...response.data.data.twoFactorAuthDetailsList];
        this.originaltwoFactAuthDetails = JSON.parse(JSON.stringify( this.twoFactAuthDetails));
        // this.twoFactAuthDetails.forEach(item => {
        //   item.highlightKeys = Object.keys(item.highLightList).filter(
        //     key => item.highLightList[key]
        //   );
        // });
      }else{
        this.notification.error('Error', response.responseStatus.message);
        this.twoFactAuthDetails = [];
        this.originaltwoFactAuthDetails = JSON.parse(JSON.stringify( this.twoFactAuthDetails));
      }
    })
  }

  filterUsers(status:string){
    if (status == "pending") {
      this.getPendingList();
    } else if (status == "all") {
      this.getAppList();
    }
  }

  onTwoFactorChange(row: any, event: boolean) {
    row.isTwoFactorEnabled = event ? 1 : 0;
    if (!row.isTwoFactorEnabled) {
      row.isEmail = 0;
      row.isSms = 0;
      row.isOverride = 0;
    }
  }

  saveAppConfig(row:any){
    const original = this.originaltwoFactAuthDetails.find(app => app.appName === row.appName);
    this.notification.remove();
    if (
      original &&
      original.isTwoFactorEnabled === row.isTwoFactorEnabled &&
      original.isEmail === row.isEmail &&
      original.isSms === row.isSms &&
      original.isOverride === row.isOverride &&
      original.isRestricted === row.isRestricted
    ) {
      this.notification.warning('Alert', 'No changes detected. Please update to save.');
      return;
    }else if(row.isTwoFactorEnabled === 1 && row.isEmail === 0 && row.isSms === 0){
      this.notification.warning('Alert', 'Please select at least one SMS or Email when 2FA is enabled.');
      return;
    }else{
      const payload = {
      appName: row.appName,
      isTwoFactorEnabled: row.isTwoFactorEnabled,
      isEmail: row.isEmail,
      isSms: row.isSms,
      isOverride: row.isOverride,
      isRestricted : row.isRestricted,
      checkerAction : "",
      checkerRemarks: "",
    };
    
    this.service.updateAuthDetails(payload).subscribe((response:any) => {
      if (response.responseStatus.status == 'success') {
        this.notification.success('Success', response.responseStatus.message);
        this.getAppList();
      } else {
        this.notification.error('Error', response.responseStatus.message);
      }
    });
    }
  }

  approveRejectSingleRec(value:any,remark:string) {
    this.notification.remove();
    if (!value.isRemarks || value.isRemarks.trim() === "") {
      this.notification.warning('Alert', 'Please enter remarks.');
      return;
    }

    if (value.isRemarks.trim().length < 5) {
      this.notification.warning('Alert', 'Remarks should be minimum 5 characters.');
      return;
    }else{
       const data = {
        appName: value.appName,
        isTwoFactorEnabled: value.isTwoFactorEnabled,
        isEmail: value.isEmail,
        isSms: value.isSms,
        checkerAction: remark,
        isOverride: value.isOverride,
        isRestricted : value.isRestricted,
        checkerRemarks: value.isRemarks,
      }
      this.service.updateAuthDetails(data).subscribe((response:any) => {
      if (response.responseStatus.status == 'success') {
        this.notification.success('Success', response.responseStatus.message);
        this.getPendingList();
      } else {
        this.notification.error('Error', response.responseStatus.message);
      }
    });
    }
  }

  auditTrailAll(record:any,type:string) {
    const data = {
      appName : record.appName,
      searchType : type
    }
    this.notification.remove();
    this.service.getAllMfaConfigAudit(data).subscribe((response:any) => {
      if (response.responseStatus.status == 'success') {
        if(response.responseStatus.message == 'No Record Found') {
          this.notification.info('Information', response.responseStatus.message);
        }
        this.auditList = [...response.data.data.pendingDataList];
        this.isShowAuditModal = true;
      } else {
        this.notification.error('Error', response.responseStatus.message);
      }
    });
  }

  handleCancel() {
    this.isShowAuditModal = false;
  }

  constructor(private service: ConfigurationService, private notification: NzNotificationService) {}
}

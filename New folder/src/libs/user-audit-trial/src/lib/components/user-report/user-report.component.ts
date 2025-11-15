import { Component, OnInit } from '@angular/core';
import { UserAuditTrialService } from '../../services/user-audit-trial.service';
import { AllUserActivityReportListData, UserRoleDetailListModel } from '../../+state/user-audit-trial.models';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import dayjs from 'dayjs';
import { Subscription } from 'rxjs';
import { AuthService } from '@auth';


@Component({
  selector: 'lib-user-report',
  standalone: false,

  templateUrl: './user-report.component.html',
  styleUrl: './user-report.component.less',
})
export class UserReportComponent implements OnInit {
  allUserList = [];
  userRoleDetailListData: Array<UserRoleDetailListModel> = new Array<UserRoleDetailListModel>();
  userDetailListData: Array<AllUserActivityReportListData> = new Array<AllUserActivityReportListData>();
  allUserListSubscription!:Subscription;
  raiseRequestSubscription!:Subscription;

  userReportData = [{
    reportType: 'All User Role Details',
    reportTypeValue: 'getUserRoleDetails',
    inputValue: '',
    userId: '',
    status: '--',
    isInputDisabled: true,
    raiseButtonEnabled: true,
    downloadButtonEnabled: false
  },
  {
    reportType: 'All User Activity Report',
    reportTypeValue: 'getReportTypeActivityDetails',
    inputValue: '',
    userId: '',
    status: '--',
    isInputDisabled: true,
    raiseButtonEnabled: true,
    downloadButtonEnabled: false
  },
  {
    reportType: 'User Wise Activity Report',
    reportTypeValue: 'userWise',
    inputValue: '',
    userId: '',
    status: '--',
    isInputDisabled: false,
    raiseButtonEnabled: true,
    downloadButtonEnabled: false
  }
  ]
  isTango : any

  constructor(private auditTrialService: UserAuditTrialService, private nzNotificationService: NzNotificationService,private authService:AuthService) {

  }
  ngOnInit(): void {
    this.GetAllUserList();
    this.isTango = process.env['TZ_UM_TANGO']
  }

  GetAllUserList() {
    let payload = {
      action: 'getAllUserList',
      browserToken: ''
    }
   this.allUserListSubscription=this.auditTrialService.FindAllUserIdList(payload).subscribe((res: any) => {
      if (res.data?.data?.userId.length > 0) {
        this.allUserList = res.data?.data?.userId;
      }
    })
  }

  onRaiseRequest(data: any) {
    if (data.reportTypeValue == 'getUserRoleDetails') {
      data.raiseButtonEnabled = false;
      let payload = {
        browserToken: '',
        reportType: data.reportTypeValue,
        action: 'userRole'
      }
      this.raiseRequestSubscription=this.auditTrialService.GetUserRoleReport(payload).subscribe((res: any) => {
        if (res.data?.data?.userRoleDetailsList.length > 0) {
          data.downloadButtonEnabled = true;
          data.status = "Completed";
          this.userRoleDetailListData = res.data?.data?.userRoleDetailsList;
        }
      })
    }
    else if (data.reportTypeValue == 'getReportTypeActivityDetails' || data.reportTypeValue=="userWise") {
      if (data.inputValue == '' && data.reportTypeValue=="userWise" ) {
        this.nzNotificationService.remove();
        this.nzNotificationService.info('Information', 'Please Enter User ID');
        return;
      }
      else if(data.reportTypeValue=="userWise")
      {
          let userExistsOrNot=this.allUserList.find((single:any)=>single.toLowerCase().includes(data.inputValue.toLowerCase()));
          if(!userExistsOrNot)
          {
            this.nzNotificationService.remove();
            this.nzNotificationService.info('Information','No Records Found For Entered User Id.');
            data.inputValue='';
            return;
          }

      }
      data.raiseButtonEnabled = false;
      let payload = {
        browserToken: '',
        reportType: data.inputValue?data.inputValue:'All',
        action: 'getReportTypeActivityDetails'
      }
     this.raiseRequestSubscription=this.auditTrialService.GetReportTypeActivityDetails(payload).subscribe((res: any) => {
        if(res.data?.data.status=="failed")
        {
          this.nzNotificationService.remove();
            this.nzNotificationService.info('Information','No Records Found For Entered User Id.');
             data.raiseButtonEnabled = true;
        }
        else if (res.data?.data?.userDetailsList.length > 0) {
          data.downloadButtonEnabled = true;
          data.status = "Completed";
          if(data.reportTypeValue=="userWise")
          {
                      data.inputValue='';
          }
          this.userRoleDetailListData = res.data?.data?.userDetailsList;
        }
      })
    }
  }

  DownloadCSV(data: any) {
    this.PrepareDataForRoleCsv(data);
  }

  PrepareDataForRoleCsv(data: any): void {
    let headers: string[] = [];
    const csvRows: string[] = [];
    let downloadFileName = "";
  
    if (data.reportTypeValue === 'getUserRoleDetails') {
      headers = [
        "SR NO",
        this.isTango === 'apple' ? 'DOMAIN ID' : 'EMP ID',
        "USER NAME",
        "ROLE NAME",
        "ROLE GRANTED DATE",
        "APP NAME",
        "IS BLOCKED",
        "IS DISABLED",
        "DISABLED DATE",
        "USER CREATED DATE",
        "DEPARTMENT NAME",
        "LOCATION NAME"
      ];
      downloadFileName = "AllUserRoleDetails";
      csvRows.push(headers.join(','));
  
      this.userRoleDetailListData.forEach((item: any, index: number) => {
        const row = [
          index + 1,
          item.empId,
          item.userName,
          item.userRole,
          item.roleGrantedDate ? dayjs(new Date(item.roleGrantedDate)).format('DD-MM-YYYY hh:mm A') : '',
          item.appName,
          item.isBlocked,
          item.isDisabled,
          item.userDisabledDate ? dayjs(new Date(item.userDisabledDate)).format('DD-MM-YYYY hh:mm A') : '',
          item.userCreatedDate ? dayjs(new Date(item.userCreatedDate)).format('DD-MM-YYYY hh:mm A') : '',
          item.deptName || '',
          item.solLocataion || ''
        ];
  
        const escaped = row.map((val) => `"${String(val).replace(/"/g, '""')}"`);
        csvRows.push(escaped.join(','));
      });
  
      // Clear after loop
      this.userRoleDetailListData = [];
  
    } else if (data.reportTypeValue === 'getReportTypeActivityDetails' || data.reportTypeValue === 'userWise') {
      headers = ['SR NO', 'USER ID', 'USER NAME', 'ACTION TAKEN', 'ACTION BY', 'ACTION DATE'];
      downloadFileName = "AllUserActivityReport";
      csvRows.push(headers.join(','));
  
      this.userRoleDetailListData.forEach((item: any, index: number) => {
        const row = [
          index + 1,
          item.userId,
          item.userName,
          item.actionTaken,
          item.actionPerformerId,
          item.actionOnDt ? dayjs(new Date(item.actionOnDt)).format('DD-MM-YYYY hh:mm A') : ''
        ];
  
        const escaped = row.map((val) => `"${String(val).replace(/"/g, '""')}"`);
        csvRows.push(escaped.join(','));
      });
  
      // Clear after loop
      this.userRoleDetailListData = [];
    }
  
    // Build and download CSV
    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
  
    const a = document.createElement('a');
    a.href = url;
    a.download = `${downloadFileName}_${this.authService.getFormattedDate()}.csv`;
    a.click();
  
    data.downloadButtonEnabled = false;
    data.raiseButtonEnabled = true;
    data.status = "--";
    data.inputValue = '';
  
    window.URL.revokeObjectURL(url);
  }
  
  ngOnDestroy()
  {
    this.raiseRequestSubscription?.unsubscribe();
    this.allUserListSubscription?.unsubscribe();
  }
}
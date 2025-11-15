import { Component, OnDestroy } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { UserReportResponseModel } from '../../+state/user-audit-trial.models';
import dayjs from 'dayjs';
import { UserAuditTrialService } from '../../services/user-audit-trial.service';
import { debounceTime, distinctUntilChanged, Subscription, take } from 'rxjs';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { DatePipe } from '@angular/common';
import { AuthService, selectClientName } from '@auth';
import { ConfigService } from 'src/libs/auth/src/lib/services/configSetting/config.service';
import { Store } from '@ngrx/store';
@Component({
  selector: 'lib-user-status',
  standalone: false,

  templateUrl: './user-status.component.html',
  styleUrl: './user-status.component.less'
})
export class UserStatusComponent implements OnDestroy {

  constructor( private store: Store,private reportService: UserAuditTrialService,public notifictaion: NzNotificationService,private datePipe: DatePipe,private authService:AuthService,private appConfig: ConfigService) { }
  ngOnDestroy(): void {
    this.getUserDetailSubscription?.unsubscribe();
  }
  userReportForm!: FormGroup;
  clientName: any;
  userReportResponseModel: Array<UserReportResponseModel> =
    new Array<UserReportResponseModel>();
  cloneUserReportResponseModel: Array<UserReportResponseModel> =
    new Array<UserReportResponseModel>();
  isTango = process.env['TZ_UM_TANGO']
  public reportColumns = [
    {
      title: this.isTango === 'apple' ? 'DOMAIN ID' : 'EMP ID',
      compare: (a: UserReportResponseModel, b: UserReportResponseModel) =>
        (a.empId || '').localeCompare(b.empId || ''),
      priority: false,
      width: '150px',
      showIn:['asOfDate','dateRange','liveUser','default']
    },
    {
      title: 'USER NAME',
      compare: (a: UserReportResponseModel, b: UserReportResponseModel) =>
        (a.userName || '').localeCompare(b.userName || ''),
      priority: false,
      width: '180px',
      showIn:['asOfDate','dateRange','liveUser','default']
    },
    {
      title: 'EMAIL ID',
      compare: (a: UserReportResponseModel, b: UserReportResponseModel) =>
        (a.emailId || '').localeCompare(b.emailId || ''),
      priority: false,
      width: '220px',
      showIn:['asOfDate','dateRange','default']
    },
    {
      title: 'MOBILE NO',
      compare: (a: UserReportResponseModel, b: UserReportResponseModel) =>
        (a.mobileNo || '').localeCompare(b.mobileNo || ''),
      priority: false,
      width: '170px',
      showIn:['asOfDate','dateRange','default']
    },
    {
      title: 'DEPARTMENT NAME',
      compare: (a: UserReportResponseModel, b: UserReportResponseModel) =>
        (a.deptName || '').localeCompare(b.deptName || ''),
      priority: false,
      width: '200px',
      showIn:['asOfDate','dateRange','default']
    },
    {
      title: 'APPLICATION NAME',
      compare: (a: UserReportResponseModel, b: UserReportResponseModel) =>
        (a.deptName || '').localeCompare(b.deptName || ''),
      priority: false,
      width: '200px',
      showIn:['liveUser']
    },
    {
      title: 'ROLE',
      compare: (a: UserReportResponseModel, b: UserReportResponseModel) =>
        (a.deptName || '').localeCompare(b.deptName || ''),
      priority: false,
      width: '200px',
      showIn:['liveUser']
    },
    {
      title: 'BRANCH NAME',
      compare: (a: UserReportResponseModel, b: UserReportResponseModel) =>
        (a.deptName || '').localeCompare(b.deptName || ''),
      priority: false,
      width: '200px',
      showIn:['liveUser']
    },
    {
      title: 'LOGIN TIME',
      compare: (a: UserReportResponseModel, b: UserReportResponseModel) => {
        const dateA = a.lastUnblockedDate
          ? new Date(a.lastUnblockedDate).getTime()
          : 0;
        const dateB = b.lastUnblockedDate
          ? new Date(b.lastUnblockedDate).getTime()
          : 0;
        return dateA - dateB;
      },
      priority: false,
      width: '160px',
      showIn:['asOfDate','dateRange','liveUser','default']
    },
    {
      title: 'LOGOUT TIME',
      compare: (a: UserReportResponseModel, b: UserReportResponseModel) => {
        const dateA = a.logoutTime
          ? new Date(a.logoutTime).getTime()
          : 0;
        const dateB = b.logoutTime
          ? new Date(b.logoutTime).getTime()
          : 0;
        return dateA - dateB;
      },
      priority: false,
      width: '160px',
      showIn:['asOfDate','dateRange','default']
    },
  ];
  public getUserDetailSubscription!:Subscription;
  ngOnInit(): void {
this.store.select(selectClientName).pipe(take(1)).subscribe(name => {
  this.clientName = name;
});    this.userReportForm = new FormGroup({
      status: new FormControl('active', Validators.required),
      userReportType: new FormControl('', Validators.required),
      dateRange: new FormControl('',),
      searchText: new FormControl('',),
    });
    this.userReportForm.get('userReportType')?.valueChanges.subscribe(value => {
      this.userReportResponseModel=[];
    const dateRangeControl = this.userReportForm.get('dateRange');
    if (value === 'dateRange') {
      dateRangeControl?.setValidators(Validators.required);
    } else {
      dateRangeControl?.clearValidators();
      dateRangeControl?.setValue(null); 
    }
    dateRangeControl?.updateValueAndValidity();
  });

    this.userReportForm.get('status')?.valueChanges.subscribe((res) => {
      this.userReportForm.get('userReportType')?.reset();
      this.userReportForm.get('dateRange')?.setValue('');
      this.cloneUserReportResponseModel=[];
      this.userReportResponseModel=[];
    });

    this.userReportForm.get('userReportType')?.valueChanges.subscribe((res) => {
      if (res === 'asOfDate' || res ==='liveUser' ) {
        this.userReportForm.get('dateRange')?.setValue('');
      }
    });

    this.userReportForm.get('searchText')?.valueChanges.pipe(
      debounceTime(200), // optional: adds slight delay
      distinctUntilChanged()
    ).subscribe(() => {
      this.applyFilter();
    });
  }

  disabledDate = (current: Date): boolean => {
    return current && current > new Date();
  };

  GetData() {
    if(this.userReportForm.invalid){
      Object.values(this.userReportForm.controls).forEach(control => {
        if (control.invalid) {
          control.markAsDirty();
          control.updateValueAndValidity({ onlySelf: true });
        }
      });
    }else{
      this.userReportResponseModel = [];
    let payload = {
      browserToken: '',
      action: 'getUserDetailListWithinDateRange',
      fromDate: this.userReportForm.get('dateRange')?.value[0]
        ? dayjs(this.userReportForm.get('dateRange')?.value[0]).format(
          'DD-MM-YYYY'
        )
        : null,
      toDate: this.userReportForm.get('dateRange')?.value[1]
        ? dayjs(this.userReportForm.get('dateRange')?.value[1]).format(
          'DD-MM-YYYY'
        )
        : null,
      userReportType: this.userReportForm.get('userReportType')?.value,
      userStatus: this.userReportForm.get('status')?.value,
    };
   this.getUserDetailSubscription=this.reportService.GetUserDetailListWithinDateRange(payload).subscribe((res: any) => {
    if(res.responseStatus.status === 'failed'){
      this.cloneUserReportResponseModel = []
      this.notifictaion.remove();
      this.notifictaion.info('Information',res.responseStatus.message)
    }
      if (payload.userStatus == "allUsers") {
        if (res.data.data.allUserList.length > 0) {
          res.data.data.allUserList.forEach((single:any)=>{
            single.lastUnblockedDate=this.datePipe.transform(single.lastUnblockedDate,"dd-MM-yyyy hh:mm a");
          })
          this.userReportResponseModel = res.data.data.allUserList;
          this.cloneUserReportResponseModel=res.data.data.allUserList;
        }
      }
      else {
        if (res.data?.data?.userStatusList.length > 0) {
          res.data.data.userStatusList.forEach((single:any)=>{
            single.loginTime=this.datePipe.transform(single.loginTime,"dd-MM-yyyy hh:mm a");
          })
          this.userReportResponseModel = res.data.data.userStatusList;
          this.cloneUserReportResponseModel=res.data.data.userStatusList;
        }
      }


    })
    }
    
  }

  ResetForm() {
    this.userReportForm.reset();
    this.cloneUserReportResponseModel=[];
    this.userReportResponseModel=[];
    this.userReportForm.get('status')?.setValue('active');
  }

  isButtonDisabled(): boolean {
    const mode = this.userReportForm.get('userReportType')?.value;
    const dateRange = this.userReportForm.get('dateRange')?.value;

    if (mode === 'asOfDate') {
      return false; // enable button
    }

    if (mode === 'dateRange') {
      return !(
        dateRange &&
        dateRange.length === 2 &&
        dateRange[0] &&
        dateRange[1]
      );
    }

    return true; // default disabled
  }

  applyFilter() {
    if (this.userReportForm.get('searchText')?.value != null) {
      const searchText = this.userReportForm.get('searchText')?.value?.toLowerCase() ?? '';
      this.userReportResponseModel = this.cloneUserReportResponseModel.filter(item =>
        [item.empId, item.userName, item.emailId, item.mobileNo,item.deptName,item.lastUnblockedDate,item.loginTime].some(val =>
          String(val).toLowerCase().includes(searchText)
        )
      );
    }

  }

  //  PrepareDataForRoleCsv() {
  //   let headers = [];
  //   const csvRows: string[] = [];
  //   let userStatus=this.userReportForm.get('status')?.value;
  //   // Add header row
  //     headers = ['SR NO', 'EMP ID', 'USER NAME', 'EMAIL ID', 'MOBILE NO', 'DEPARTMENT NAME', 'LOGIN TIME'];
  //     csvRows.push(headers.join('|'));
  //     this.cloneUserReportResponseModel.forEach((item: any, index: any) => {
  //       const formattedDate = userStatus === 'allUsers'? (item.lastUnblockedDate || ''): (item.loginTime || '') || '';
  //       const row = [
  //         index + 1,
  //         item.empId,
  //         item.userName,
  //         item.emailId,
  //         item.mobileNo?item.mobileNo:'',
  //         item.departmentName?item.departmentName:'',
  //         formattedDate,
  //       ];
  //       const escaped = row.map((val) => `"${String(val).replace(/"/g, '""')}"`);
  //       csvRows.push(escaped.join('|'));
  //     });
  //   const csvContent = csvRows.join('\n');
  //   const blob = new Blob([csvContent], { type: 'text/csv' });
  //   const url = window.URL.createObjectURL(blob);
  //   const a = document.createElement('a');
  //   a.href = url;
  //   a.download = `UserStatus_${this.authService.getFormattedDate()}.csv`;
  //   a.click();
  //   window.URL.revokeObjectURL(url);
  // }

  // DownloadCSV()
  // {
  //     if(this.cloneUserReportResponseModel.length==0)
  //     {
  //         this.notifictaion.warning('Information',"No Record Found");
  //         return;
  //     }
  //     this.PrepareDataForRoleCsv();

  // }  
  
  DownloadCSV(): void {
    if (!this.cloneUserReportResponseModel || this.cloneUserReportResponseModel.length === 0) {
      this.notifictaion.remove();
      this.notifictaion.info('Information', 'No data found.');
      return;
    }
  
    const userStatus = this.userReportForm.get('status')?.value;
  
    const csvData = this.cloneUserReportResponseModel.map((item: any, index: number) => ({
      'SR NO': '' + (index + 1),
      [this.isTango === 'apple' ? 'DOMAIN ID' : 'EMP ID']: item.empId || '',
      'USER NAME': item.userName || '',
      'EMAIL ID': item.emailId || '',
      'MOBILE NO': item.mobileNo || '',
      'DEPARTMENT NAME': item.deptName || '',
      'LOGIN TIME': userStatus === 'allUsers'
        ? (item.lastUnblockedDate || '')
        : (item.loginTime || '')
    }));
  
    const headers = Object.keys(csvData[0]).join(',');
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      encodeURIComponent(
        headers +
          '\n' +
          csvData.map((row) => Object.values(row).join(',')).join('\n')
      );
  
    const today = new Date();
    const datePart = today
      .toLocaleDateString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      })
      .replace(/\//g, '-');
  
    const timePart = today
      .toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
      .replace(/:/g, '-');
  
    const filename = `UserStatus_${datePart}_${timePart}.csv`;
  
    const link = document.createElement('a');
    link.setAttribute('href', csvContent);
    link.setAttribute('download', filename);
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
  
}


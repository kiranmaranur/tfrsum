import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { UserActionTrackerList } from '../../+state/user-audit-trial.models';
import { UserAuditTrialService } from '../../services/user-audit-trial.service';
import dayjs from 'dayjs';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { debounceTime, distinctUntilChanged, Subscription } from 'rxjs';
import { AuthService } from '@auth';

@Component({
  selector: 'lib-user-activity',
  standalone: false,

  templateUrl: './user-activity.component.html',
  styleUrl: './user-activity.component.less'
})
export class UserActivityComponent implements OnInit ,OnDestroy {
  userActivityForm!: FormGroup;
  userActionTrackerList: Array<UserActionTrackerList> = new Array<UserActionTrackerList>();
  cloneUserActionTrackerList: Array<UserActionTrackerList> = new Array<UserActionTrackerList>();
  public userActionTrackerSubscription!:Subscription;
  isTango = process.env['TZ_UM_TANGO']
  public userActivityColumns = [
    {
      title: this.isTango === 'apple' ? 'DOMAIN ID' : 'USER ID',
      compare: (a: UserActionTrackerList, b: UserActionTrackerList) =>
        (a.userId || '').localeCompare(b.userId || ''),
      priority: false,
      width: '100px',
    },
    {
      title: 'USER NAME',
      compare: (a: UserActionTrackerList, b: UserActionTrackerList) =>
        (a.userName || '').localeCompare(b.userName || ''),
      priority: false,
      width: '150px',
    },
    {
      title: 'ACTION TAKEN',
      compare: (a: UserActionTrackerList, b: UserActionTrackerList) =>
       (a.actionTaken || '').localeCompare(b.actionTaken || ''),
      priority: false,
      width: '400px',
    },
    {
      title: 'ACTION BY',
      compare: (a: UserActionTrackerList, b: UserActionTrackerList) =>
        (a.actionPerformerId || '').localeCompare(b.actionPerformerId || ''),
      priority: false,
      width: '280px',
    },
    {
      title: 'ACTION ON DATE',
      compare: (a: UserActionTrackerList, b: UserActionTrackerList) => {
        const dateA = a.actionOnDt
          ? new Date(a.actionOnDt).getTime()
          : 0;
        const dateB = b.actionOnDt
          ? new Date(b.actionOnDt).getTime()
          : 0;
        return dateA - dateB;
      },
      priority: false,
      width: '180px',
    },
  ];

  constructor(private userActivityService:UserAuditTrialService,private nofiticationService:NzNotificationService,private authService:AuthService)
  {

  }
  ngOnInit(): void {
    this.userActivityForm = new FormGroup({
      dateRange: new FormControl('', [Validators.required]),

      searchText: new FormControl(''),
    });

    this.userActivityForm.get('searchText')?.valueChanges.pipe(
          debounceTime(200),
          distinctUntilChanged()
        ).subscribe(() => {
          this.applyFilter();
        });

    this.userActivityForm.get('fromDate')?.valueChanges.subscribe((res) => {
      if(res==null)
      {
            this.userActivityForm.reset();
            return;
      }
      let toDateValue = this.userActivityForm.get('toDate')?.value;
      if (toDateValue == null || toDateValue == "") {
        const newDate = new Date(res);
        newDate.setDate(newDate.getDate() + 30);
        const today = new Date();
        const finalDate = newDate > today ? today : newDate;
        this.userActivityForm.get('toDate')?.setValue(finalDate);
      }
      else {
        const fromDate = new Date(res); 
        const toDate = new Date(toDateValue); 

        // Calculate fromDate + 30 days
        const maxAllowedToDate = new Date(fromDate);
        maxAllowedToDate.setDate(fromDate.getDate() + 30);

        // Cap toDate at today's date if needed
        const today = new Date();
        const maxDate = maxAllowedToDate > today ? today : maxAllowedToDate;

        // Ensure toDate is within [fromDate, maxDate]
        if (toDate < fromDate || toDate > maxDate) {
          // Adjust toDate to maxDate if it's outside valid range
          this.userActivityForm.get('toDate')?.setValue(maxDate);
        }
      }
      })
  }
  ngOnDestroy(): void {
    this.userActionTrackerSubscription?.unsubscribe();
  }

  disabledDate = (current: Date): boolean => {
    return current && current > new Date();
  };

 disableToDate = (current: Date): boolean => {
  const fromDateControl = this.userActivityForm.get('fromDate')?.value;

  if (!fromDateControl) {
    return current > new Date(); 
  }

  const fromDate = new Date(fromDateControl);
  fromDate.setHours(0, 0, 0, 0); 
  const today = new Date();
  today.setHours(0, 0, 0, 0); 

  // Disable if current is before fromDate or after today
  return current < fromDate || current > today;
};
  ResetForm() {
    this.userActivityForm.reset();
    this.cloneUserActionTrackerList=[];
    this.userActionTrackerList=[];
  }

  GetData() {
    if(this.userActivityForm.invalid){
      Object.values(this.userActivityForm.controls).forEach(control => {
        if (control.invalid) {
          control.markAsDirty();
          control.updateValueAndValidity({ onlySelf: true });
        }
      });
    }else{
      this.cloneUserActionTrackerList=[];
    this.userActionTrackerList=[];
    const range = this.userActivityForm.get('dateRange')?.value;
    let fromDate = range?.[0] ? dayjs(range[0]).format('DD-MM-YYYY') : null;
    let toDate = range?.[1] ? dayjs(range[1]).format('DD-MM-YYYY') : null;

    let payload={
      action:'getUserActivityDetailsWithinDateRange',
      browserToken:'',
      fromDate:fromDate,
      toDate:toDate
    }
   this.userActionTrackerSubscription= this.userActivityService.GetUserActivityDetailsWithinDateRange(payload).subscribe((res:any)=>{
    if(res.data.responseStatus.status === 'success'){
      if(res.data.data.userActionsTrackerList.length>0)
        {
            this.cloneUserActionTrackerList=res.data.data.userActionsTrackerList;
            this.cloneUserActionTrackerList.forEach((single)=>{
              if(single.actionOnDt)
                single.formattedDate=dayjs(single.actionOnDt).format('DD-MM-YYYY hh:mm A');
            })
            this.userActionTrackerList=this.cloneUserActionTrackerList;
        }
    }else if(res.data.responseStatus.status === 'failed' && res.data.data.userActionsTrackerList.length < 1){
      this.nofiticationService.remove();
      this.nofiticationService.info('Information',res.data.responseStatus.message)
    }else{
     this.nofiticationService.remove();
      this.nofiticationService.error('Error',res.data.responseStatus.message) 
    } 
    
    })
    }
    
  }

  applyFilter() {
    if (this.userActivityForm.get('searchText')?.value != null) {
      const searchText = this.userActivityForm.get('searchText')?.value?.toLowerCase() ?? '';
      this.userActionTrackerList = this.cloneUserActionTrackerList.filter(item =>
        [item.userId, item.userName, item.actionTaken, item.actionPerformerId,item.formattedDate].some(val =>
          String(val).toLowerCase().includes(searchText)
        )
      );
    }

  }

  //  PrepareDataForRoleCsv() {
  //   let headers = [];
  //   const csvRows: string[] = [];
  //   // Add header row
  //     headers =  ['SR NO', 'USER ID', 'USER NAME', 'ACTION TAKEN', 'ACTION PERFORMED BY', 'ACTION DATE'];
  //     csvRows.push(headers.join('|'));
  //     this.cloneUserActionTrackerList.forEach((item: any, index: any) => {
  //       const formattedDate = dayjs(item.actionOnDt).format('DD-MM-YYYY hh:mm A');
  //       const row = [
  //         index + 1,
  //         item.userId,
  //         item.userName,
  //         item.actionTaken,
  //         item.actionPerformerId,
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
  //   a.download = `UserActivity_${this.authService.getFormattedDate()}.csv`;
  //   a.click();
  //   window.URL.revokeObjectURL(url);
  // }
  DownloadCSV(): void {
    if (!this.cloneUserActionTrackerList || this.cloneUserActionTrackerList.length === 0) {
      this.nofiticationService.remove();
      this.nofiticationService.info('Information', 'No data found.');
      return;
    }
  
    const csvData = this.cloneUserActionTrackerList.map((item: any, index: number) => ({
      'SR NO': '' + (index + 1),
      [this.isTango === 'apple' ? 'DOMAIN ID' : 'USER ID']: item.userId || '',
      'USER NAME': item.userName || '',
      'ACTION TAKEN': item.actionTaken || '',
      'ACTION BY': item.actionPerformerId || '',
      'ACTION DATE': dayjs(item.actionOnDt).format('DD-MM-YYYY hh:mm A') || '',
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
  
    const filename = `UserActivity_${datePart}_${timePart}.csv`;
  
    const link = document.createElement('a');
    link.setAttribute('href', csvContent);
    link.setAttribute('download', filename);
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
  

  // DownloadCSV()
  // {
  //     if(this.cloneUserActionTrackerList.length==0)
  //     {
  //         this.nofiticationService.warning('Information',"No Record Found");
  //         return;
  //     }
  //     this.PrepareDataForRoleCsv();

  // }
  
}

import { ChangeDetectorRef, Component, EventEmitter, Input, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';
import { BulkUserResponseModel, UserAuditResponseModel, usersList } from '../../+state/users.models';
import { UsersService } from '../../services/users.service';
import { Observable, Subscription } from 'rxjs';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { LoaderService } from '@shared';
import { selectUserData, UserData } from '@auth';
import { Store } from '@ngrx/store';

@Component({
  selector: 'lib-users-table',
  standalone: false,
  templateUrl: './users-table.component.html',
  styleUrl: './users-table.component.less',
})
export class UsersTableComponent implements OnDestroy,OnInit {
  @Input() usersList: usersList[] = [];
  @Input() selected: string = 'active';
  @Input() loggedInUserId: number = 0;
  @Input() isShowBulkTable: boolean = false;
  userloginData!: UserData | any;
 @Output() blockUnBlockButtonEnabledORNot: EventEmitter<boolean> = new EventEmitter<boolean>();
 @Output() callAllActiveUser: EventEmitter<string> = new EventEmitter<string>();
@Output() editUserData: EventEmitter<any> = new EventEmitter<any>();
globalLoading$: Observable<boolean> | undefined;
isOpenAuditModel = false;
@Input() checked = false;
  loading = false;
  indeterminate = false;
  setOfCheckedItems = new Set<number>();
  public isShowAuditModal: boolean = false;
  public auditTrailData: Array<UserAuditResponseModel> = new Array<UserAuditResponseModel>();
  public auditDataSubscription!: Subscription;
  public isSelectedAllRecords:boolean=false;
  public isMoreThenOneRecordSelected:boolean=false;
  public unLockUserSubscription!:Subscription;
  public unBlockUserSubscription!:Subscription;
  public downloadFileSubscription!:Subscription;
  @Output() selectedItemsChange = new EventEmitter<Set<number>>();
  isTango = process.env['TZ_UM_TANGO']
  listOfColumn = [
    {
      title: this.isTango === 'apple' ? 'DOMAIN ID' : 'EMP ID',
      compare: (a: usersList, b: usersList) => (a.empId || '').localeCompare(b.empId || ''),
      priority: false,
    },
    {
      title: 'USER NAME',
      compare: (a: usersList, b: usersList) =>
        (a.userName || '').localeCompare(b.userName || ''),
      priority: false,
    },

    {
      title: 'EMAIL ID',
      compare: (a: usersList, b: usersList) =>
        (a.emailId || '').localeCompare(b.emailId || ''),
      priority: false,
    },
    {
      title: 'MOBILE NUMBER',
      compare: (a: usersList, b: usersList) =>
        (a.mobileNo || '').localeCompare(b.mobileNo || ''),
      priority: false,
    },
    {
      title: 'DEPARTMENT NAME',
      compare: (a: usersList, b: usersList) =>
        (a.deptName || '').localeCompare(b.deptName || ''),
      priority: false,
    },
    
    {
      title: 'BLOCKED',
      compare: (a: usersList, b: usersList) => a.isBlocked - b.isBlocked,
      priority: false,
    },
    {
      title: 'LOCKED',
      compare: (a: usersList, b: usersList) => a.isLocked - b.isLocked,
      priority: false,
    },
    {
      title: 'DISABLED',
      compare: (a: usersList, b: usersList) => a.isDisabled - b.isDisabled,
      priority: false,
    },
    {
      title: 'ACTION',
      compare: (a: usersList, b: usersList) => (a.lastAction || '').localeCompare(b.lastAction || ''),
      priority: false,
    },
    {
      title: 'MAKER DETAILS',
      compare: (a: usersList, b: usersList) => (a.makerUserName || '').localeCompare(b.makerUserName || ''),
      priority: false,
    },
    {
      title: 'MAKER DATE & TIME',
      compare: (a: usersList, b: usersList) => new Date(a.makerDateTime).getTime() - new Date(b.makerDateTime).getTime(),
      priority: false,
    },

    {
      title: 'CHECKER DETAILS',
      compare: (a: usersList, b: usersList) =>
        (a.checkerUserName || '').localeCompare(b.checkerUserName || ''),
      priority: false,
    },
    {
      title: 'CHECKER DATE & TIME',
      compare: (a: usersList, b: usersList) =>
       ( a.checkerDateTime || '').localeCompare(b.checkerDateTime || ''),
      priority: false,
    },
    {
      title: 'CHECKER ACTION',
      compare: (a: usersList, b: usersList) =>
        a.checkerAction - b.checkerAction,
      priority: false,
    },
    {
      title: 'PENDING SINCE',
      compare: (a: usersList, b: usersList) => a.pendingSince - b.pendingSince,
      priority: false,
    },


  ];
  listOfColumnForBulkUserUpload = [
    {
      title: 'FILE NAME',
      compare: (a: BulkUserResponseModel, b: BulkUserResponseModel) => (a.filename || '').localeCompare(b.filename || ''),
      priority: false,
      width: '200px'
    },
    {
      title: 'FILE TYPE',
      compare: (a: BulkUserResponseModel, b: BulkUserResponseModel) =>
        (a.fileExtn || '').localeCompare(b.fileExtn || ''),
      priority: false,
      width:'80px'
    },

    {
      title: 'UPLOADED DATE',
      compare: (a: BulkUserResponseModel, b: BulkUserResponseModel) =>
        new Date(a.uploadedDate ? a.uploadedDate : '').getTime() - new Date(b.uploadedDate ? b.uploadedDate : '').getTime(),
      priority: false,
      width: '130px'
    },
    {
      title: 'UPLOADED BY',
      compare: (a: BulkUserResponseModel, b: BulkUserResponseModel) =>
        (a.uploadedByUserName || '').localeCompare(b.uploadedByUserName || ''),
      priority: false,
      width:'100px'
    },
    {
      title: 'TOTAL RECORDS',
      compare: (a: BulkUserResponseModel, b: BulkUserResponseModel) =>
        a.totalRecords - b.totalRecords,
      priority: false,
      width:'120px'
    },
    {
      title: 'SUCCESS RECORDS',
      compare: (a: BulkUserResponseModel, b: BulkUserResponseModel) => a.successRecords - b.successRecords,
      priority: false,
      width:'125px'
    },
    {
      title: 'FAILURE RECORDS',
      compare: (a: BulkUserResponseModel, b: BulkUserResponseModel) => a.failedRecords - b.failedRecords,
      priority: false,
      width:'120px'
    },
    {
      title: 'FILE STATUS',
      compare: (a: BulkUserResponseModel, b: BulkUserResponseModel) => (a.fileStatus || '').localeCompare(b.fileStatus || ''),
      priority: false,
      width:'90px'
    },
  ];
  @Input() bulkUserData: BulkUserResponseModel[] = [];

  OpenAuditModal(data: any) {
    let payload = {
      empId: data.empId,
      type: "auditById"
    }
    this.auditDataSubscription = this.userService.getUserDetailsHistoryAuditMaker(payload).subscribe((res: any) => {
      if(res.data.responseStatus.status === 'success'){
        if (res.data.data.UserActionsTrackerList.length > 0) {
          this.auditTrailData = res.data.data.UserActionsTrackerList;
          this.isShowAuditModal = true;
      }
      }
      if(res.data.responseStatus.status === 'failed'){
        this.notificationService.remove();
        this.notificationService.info('Information' ,res.data.responseStatus.message)
      }
    })
  }

  OpenAwaitingcheckerAuditModal(data: any) {
    let payload = {
      actionOnUserId:data.parentId,
      empId: data.empId,
      type: "auditById",
      userName:data.userName
    }
    this.auditDataSubscription = this.userService.getMakerActionPendingList(payload).subscribe((res: any) => {
      if(res.data.responseStatus.status === 'success'){
        if (res.data.data.UserActionsTrackerList.length > 0) {
          this.auditTrailData = res.data.data.UserActionsTrackerList;
          this.isShowAuditModal = true;
      }
      }else if(res.data.responseStatus.status === 'failed'){
        this.notificationService.remove();
        this.notificationService.info('Information',res.data.responseStatus.message)
      }
    })
  }

  OnClickDownloadBulkTable(typeOfReport: string = "", fileId: number = 0) {
    let payload = {
      fileId: fileId,
      moduleName: "uploadToCreate",
      recordStatus: typeOfReport,
      browserToken: ''
    }
   this.downloadFileSubscription=this.userService.DownloadProcessedFile(payload).subscribe((res: any) => {
      if (res.data.data.createByUploadExcelList.length > 0) {
        this.DownloadCSVForBulkTable(res.data.data.createByUploadExcelList,typeOfReport)
      }
    })
  }
  DownloadCSVForBulkTable(data: any, typeOfReport: string = "") {
    let headers = [];
    const csvRows: string[] = [];
    let downloadFileName = "";
    // Add header row
      headers = ['SR.NO', this.isTango === 'apple' ? 'DOMAIN ID' : 'EMP ID', 'USER NAME', 'MOBILE NUMBER', 'EMAIL ID', 'SELECTED ROLES', 'SUPER ADMIN', 'DEPARTMENT NAME', 'STATUS', 'MESSAGE'];
      switch(typeOfReport)
      {
          case 'total':
            downloadFileName='Total_Records'
            break;
          case 'success':
            downloadFileName='Success_Records'
            break;
          case 'failed':
            downloadFileName='Failed_Records'
            break;
      }
      csvRows.push(typeOfReport.charAt(0).toUpperCase()+typeOfReport.slice(1,)+" Records Report");
      csvRows.push(headers.join(','));
      data.forEach((item: any, index: any) => {
        const row = [
          index + 1,
          item.empId,
          item.userName,
          item.mobileNo,
          item.emailId,
          item.selectedRoles,
          item.isSuperAdmin == 0 ? 'No' : 'Yes',
          item.deptName,
          item.status,
          item.message,
        ];
        // Add data rows

        const escaped = row.map((val) => `"${String(val).replace(/"/g, '""')}"`);
        csvRows.push(escaped.join(','));
      });
    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${downloadFileName}_${this.getFormattedDate()}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  }
    private getFormattedDate(): string {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const monthName = now
      .toLocaleString('default', { month: 'long' })
      .toLowerCase(); // e.g., april
    const year = now.getFullYear();

    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    const formattedHours = String(hours).padStart(2, '0');
    return `${day}_${monthName}_${year}_${formattedHours}_${minutes}_${seconds}_${ampm}`;
  }
  constructor(private userService: UsersService,
    private notificationService:NzNotificationService,
    private _loaderService: LoaderService,
    private store: Store,
    private cdRef: ChangeDetectorRef
    
  ) {
    this.globalLoading$ = this._loaderService.globalLoading$;
   }
  ngOnInit(): void {
       this.store.select(selectUserData).subscribe((res) => {
      this.userloginData = res
    }); 
    this.checked = false
   
   }
   ngOnChanges(changes: SimpleChanges): void {
      if (changes['selected']) {
        this.setOfCheckedItems.clear();
        this.checked = false;
        this.indeterminate = false;
      }
    }

    resetSelection(): void {
      this.setOfCheckedItems.clear();
      this.checked = false;
      this.indeterminate = false;
    }

  
  ngOnDestroy(): void {
      this.unLockUserSubscription?.unsubscribe();
      this.unBlockUserSubscription?.unsubscribe();
      this.downloadFileSubscription?.unsubscribe();
      this.auditDataSubscription?.unsubscribe();
  }

  CheckAllOrRemove()
  {
      if(this.isSelectedAllRecords)
      {
          this.usersList.forEach((single:any)=>{
            if(single.isEditable!=0 && this.loggedInUserId!=single.userId)
            {
                single["isSelected"]=true;
            }
          })
      }
      else{
         this.usersList.forEach((single:any)=>{
            single["isSelected"]=false;
          })
      }
      this.NeedToButtonEnabledOrNot();
      let count=this.usersList.filter((single:any)=>single.isSelected==true).length;
      if(count==0)
      {
        this.isSelectedAllRecords=false;
      }
  }
  CheckAllSelectedOrNot()
  {
      this.NeedToButtonEnabledOrNot();
      let isAllSelected=this.usersList.every((single:any)=>single.isSelected==true);

      if(isAllSelected)
      {
          this.isSelectedAllRecords=true;
      }
      else{
          this.isSelectedAllRecords=false;
      }
    if(this.usersList.length<=1)
    {
          this.isSelectedAllRecords=false;
    }
   
  }
  NeedToButtonEnabledOrNot()
  {
    let selectedRecords=this.usersList.filter((single:any)=>single.isSelected==true);
      if(selectedRecords.length>1)
      {
        this.isMoreThenOneRecordSelected=true;
        this.blockUnBlockButtonEnabledORNot.emit(this.isMoreThenOneRecordSelected);
      }
      else{
        this.isMoreThenOneRecordSelected=false;
        this.blockUnBlockButtonEnabledORNot.emit(this.isMoreThenOneRecordSelected);
      }
  }
  
    UnBlockUser(userData:any)
    {
      let payload={
        userId:[userData.userId],
        browserToken:'',
      }
     this.unBlockUserSubscription=this.userService.UnBlockUsers(payload).subscribe((res:any)=>{
            if(res.data?.responseStatus.status=="success")
            { 
                this.notificationService.remove();
                this.notificationService.success("Success",res.data.responseStatus.message);
                this.callAllActiveUser.emit('all');
            }
            else{
                this.notificationService.remove();
                this.notificationService.info("Information",res.data.responseStatus.message);
            }
      })
    }
    GetUserDetail(userDetail:any,userStatus:string='')
    {
        // userDetail["userStatus"]=userStatus;
        const updatedUser = { ...userDetail, userStatus: userStatus };
        this.editUserData.emit(updatedUser);
    }

    UnLockUsers(userData:any)
    {
        let payload={
            userId:[userData.userId],
            browserToken:''
        }
      this.unLockUserSubscription=this.userService.UnLockUsers(payload).subscribe((res:any)=>{
            if(res.data.responseStatus.status=="success")
            {
              this.notificationService.remove();
              this.notificationService.success("Success",res.responseStatus.message);
              this.callAllActiveUser.emit('active');
            }
            else{
              this.notificationService.remove();
                this.notificationService.info("Information",res.data.responseStatus.message);
            }
        })
    }

  CheckAllButtonEnabledOrNot()
  {
    let countOfEnabledData=this.usersList.filter((single)=>(single.isEditable==1 && this.loggedInUserId!=single.userId && this.loggedInUserId!=single.parentId )).length;
    if(countOfEnabledData<=1)
    {
        return true
    }
    else{
      return false;
    }
  }

    
 onAllChecked(checked: boolean): void {
  this.usersList
    .filter(({ isEditable }) => isEditable !== 0)
    .forEach(({ userId }) => this.updateCheckedSet(userId, checked));
  this.refreshCheckedStatus();
  this.selectedItemsChange.emit(new Set(this.setOfCheckedItems));
}

updateCheckedSet(userId: number, checked: boolean): void {
  const item = this.usersList.find(i => i.userId === userId);
  if (!item) return;

  if (checked) {
    this.setOfCheckedItems.add(userId);
  } else {
    this.setOfCheckedItems.delete(userId);
  }

  this.selectedItemsChange.emit(new Set(this.setOfCheckedItems)); // emit entire selected item list
}

  refreshCheckedStatus(): void {
  const listOfEnabledData = this.usersList.filter(({ isEditable }) => isEditable !== 0);
  this.checked = listOfEnabledData.every(({ userId }) => this.setOfCheckedItems.has(userId));
  this.indeterminate = listOfEnabledData.some(({ userId }) => this.setOfCheckedItems.has(userId)) && !this.checked;
}

   onItemChecked(userId: number, checked: boolean): void {
    this.updateCheckedSet(userId, checked);
    this.refreshCheckedStatus();
  }
}


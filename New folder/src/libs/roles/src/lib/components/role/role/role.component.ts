import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { RoleHistoryAuditResponseModel, RoleResponseModel, RoleWiseUserList, UserListModel, UserRolesPendingResponseModel } from '../../../+state/role.models';
import { AbstractControl, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { RoleService } from '../../../services/role.service';
import { debounceTime, distinctUntilChanged, Observable, Subscription, take } from 'rxjs';
import { select, Store } from '@ngrx/store';
import { getAllRoles, getAllRoleSuccess } from '../../../+state/role.actions';
import { selectCount, selectGetAllRoles } from '../../../+state/role.selectors';
import { getAllAwatingCheckerApprovalData, getAllAwatingCheckerApprovalDataSuccess } from '../../../+state/user-list.actions';
import { selectAwatingCheckerCount, selectGetAllUserList } from '../../../+state/user-list.selectors';
import { DatePipe } from '@angular/common';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { AuthService, selectUser } from '@auth';
import { Actions, ofType } from '@ngrx/effects';
import { CheckerRemarksComponent } from 'src/libs/shared/src/lib/components/checker-remarks/checker-remarks.component';
import { NzModalService } from 'ng-zorro-antd/modal';

@Component({
  selector: 'lib-role',
  standalone: false,

  templateUrl: './role.component.html',
  styleUrl: './role.component.less'
})
export class RoleComponent implements OnInit, OnDestroy {
  selectedValue: string = "Role List";
  // pendingCheckerApprovalCount:number=0;
  roleData: Array<RoleResponseModel> = new Array<RoleResponseModel>();
  roleData$: Observable<RoleResponseModel[]>;
  awatingUserListData$: Observable<UserRolesPendingResponseModel[]>;
  pendingCheckerApprovalCount:number=0;
  pendingCheckerApprovalCount$: Observable<number>;
  // pendingCheckerApprovalCountFromCheckerApproval$: Observable<number>;
  searchFilter: string = "";
  roleForm!: FormGroup;
  roleDataSubscription!: Subscription;
  filteredRoles: any[] = [];
  pendingfilteredRoles: any[] =[]
  public isShowRoleAuditModal = false;
  public roleAuditData: any = [];
  public isShowRoleUpdateModal = false;
  public editableSelectedRole: string = "";
  public editableRoleId: number = 0;
  public selectedUsersByRole: any = [];
  public allUsersList: Array<UserListModel> = new Array<UserListModel>();
  public roleWiseUserList: Array<RoleWiseUserList> = new Array<RoleWiseUserList>();
  public userActionsTrackerList: Array<RoleHistoryAuditResponseModel> = new Array<RoleHistoryAuditResponseModel>();
  isSelectAllDisabled = false;
  public awatingCheckerApprovalUserList: Array<UserRolesPendingResponseModel> = new Array<UserRolesPendingResponseModel>();
  public isSelectedRoleList: boolean = true;
  public isShowRoleAuditModalForPendingCheckerApproval = false;
  public selectAllSelected:boolean=false;
  checked = false;
  loading = false;
  indeterminate = false;
  setOfCheckedItems = new Set<number>();
  currentAction = ''
  isTango : any
  public listOfColumnForUserRoles = [
    {
      title: 'APPLICATION NAME',
      compare: (a: RoleResponseModel, b: RoleResponseModel) =>
        (a.appName || '').localeCompare(b.appName || ''),
      priority: false,
      width: '160px',
    },

    {
      title: 'ROLE NAME',
      compare: (a: RoleResponseModel, b: RoleResponseModel) =>
        (a.roleName || '').localeCompare(b.roleName || ''),
      priority: false,
      width: '160px'
    },
    // {
    //   title: 'DESCRIPTION',
    //   compare: (a: RoleResponseModel, b: RoleResponseModel) =>
    //     (a.roleDescription || '').localeCompare(b.roleDescription || ''),
    //   priority: false,
    //   width: '200px'

    // },
    {
      title: 'USERS',
      compare: (a: RoleResponseModel, b: RoleResponseModel) =>
        a.userCount - b.userCount,
      priority: false,
      width: '100px'
    },
  ];
  public awatingCheckApprovalColumns = [
    {
      title: 'APPLICATION NAME',
      compare: (a: UserRolesPendingResponseModel, b: UserRolesPendingResponseModel) =>
        (a.appName[0] || '').localeCompare(b.appName[0] || ''),
      priority: false,
      width: '170px',
      stickyLeft: true,
      stickyRight:false
    },
    {
      title: 'USER NAME',
      compare: (a: UserRolesPendingResponseModel, b: UserRolesPendingResponseModel) =>
       ( a.userName || '').localeCompare(b.userName || ''),
      priority: false,
      width: '200px',
      stickyLeft: false,
      stickyRight:false
    },
    {
      title: 'ROLE GRANTED',
      compare: (a: UserRolesPendingResponseModel, b: UserRolesPendingResponseModel) =>
        (a.userRoleGranted[0] || '').localeCompare(b.userRoleGranted[0] || ''),
      priority: false,
      width: '150px',
      stickyLeft: false,
      stickyRight:false

    },
    {
      title: 'ROLE REVOKED',
      compare: (a: UserRolesPendingResponseModel, b: UserRolesPendingResponseModel) =>
        (a.userRoleRevoked[0] || '').localeCompare(b.userRoleRevoked[0] || ''),
      priority: false,
      width: '150px',
      stickyLeft: false,
      stickyRight:false
    },
    {
      title: 'ACTION TAKEN',
      compare: (a: UserRolesPendingResponseModel, b: UserRolesPendingResponseModel) =>
        (a.actionTaken || '').localeCompare(b.actionTaken || ''),
      priority: false,
      width: '150px',
      stickyLeft: false,
      stickyRight:false
    },
    {
      title: 'MAKER DATE & TIME',
      compare: (a: UserRolesPendingResponseModel, b: UserRolesPendingResponseModel) => {
        const dateA = a.makerDateTime ? new Date(a.makerDateTime).getTime() : 0;
        const dateB = b.makerDateTime ? new Date(b.makerDateTime).getTime() : 0;
        return dateA - dateB;
      },
      priority: false,
      width: '220px',
      stickyLeft: false,
      stickyRight:false
    },
    {
      title: 'PENDING SINCE',
      compare: (a: UserRolesPendingResponseModel, b: UserRolesPendingResponseModel) =>
        a.pendingSince - b.pendingSince,
      priority: false,
      width: '150px',
      stickyLeft: false,
      stickyRight:false
    },
    {
      title: 'REMARK',
      priority: false,
      width: '170px',
      stickyLeft: false,
      stickyRight:true
    },
    {
      title: 'ACTION',
      priority: false,
      width: '150px',
      stickyLeft: false,
      stickyRight:true
    },
  ];
  public getAllUserSubscription!:Subscription;
  public getUserRoleByIdSubscription!:Subscription;
  public auditTrialCheckerApprovalSubscription!:Subscription;
  public updateRoleToUserSubscription!:Subscription;
  public currentUserLoggedInId:number=0;
  constructor(private roleService: RoleService, private store: Store,private actions$ : Actions, private datePipe: DatePipe,private nzNotificationSerivce:NzNotificationService,private authService:AuthService, private cdr: ChangeDetectorRef,private modal: NzModalService) {
    this.roleData$ = this.store.pipe(select(selectGetAllRoles));
    this.awatingUserListData$ = this.store.pipe(select(selectGetAllUserList));

    this.pendingCheckerApprovalCount$ = this.store.select(selectCount);
    // this.pendingCheckerApprovalCountFromCheckerApproval$ = this.store.select(selectAwatingCheckerCount);
  }
  ngOnDestroy(): void {
      this.roleDataSubscription?.unsubscribe();
      this.getAllUserSubscription?.unsubscribe();
      this.auditTrialCheckerApprovalSubscription?.unsubscribe();
      this.getUserRoleByIdSubscription?.unsubscribe();
      this.updateRoleToUserSubscription?.unsubscribe();

  }
  ngOnInit(): void {
    this.roleForm = new FormGroup({
      selectedValue: new FormControl('Role List', [Validators.required]),
      search: new FormControl(''),
      remark: new FormControl({ value: '', disabled: true },[Validators.required,],),
      selectAllOrNot: new FormControl(false, [Validators.required]),
    });
    this.pendingCheckerApprovalCount$.subscribe((res)=>{
      this.pendingCheckerApprovalCount=res;
    })

    // this.pendingCheckerApprovalCountFromCheckerApproval$.subscribe((res)=>{
    //   this.pendingCheckerApprovalCount=res;
    // })
    this.roleData$.subscribe((res) => {
      this.roleData = res;
      this.filteredRoles = res;
    })
    this.awatingUserListData$.subscribe((res) => {
      this.pendingfilteredRoles = res.map(item => ({
    ...item,
     remarks:'',
    isCheckBoxSelected: false,
   
}))
      this.awatingCheckerApprovalUserList = res.map(item => ({
    ...item,
     remarks:'',
    isCheckBoxSelected: false,
   
}
))
    let data=this.awatingCheckerApprovalUserList;
    if(this.awatingCheckerApprovalUserList.length==0)
    {
        // this.roleForm.get('selectedValue')?.setValue('Role List',{EmitEvent: false, onlySelf: true});
    }
    this.awatingCheckerApprovalUserList=[];
    this.awatingCheckerApprovalUserList=data;
    })
    this.RefreshData();
    // this.GetAllUsers();

    this.roleForm.get('search')?.valueChanges.pipe(
      debounceTime(200), // optional: adds slight delay
      distinctUntilChanged()
    ).subscribe(() => {
      this.applyFilter();
    });
    this.roleForm.get('selectedValue')?.valueChanges.subscribe((res) => {
      this.setOfCheckedItems.clear();
      this.checked = false;
      this.indeterminate = false;
      this.nzNotificationSerivce.remove();
      // console.log(res);
      if (res == "Role List") {
            let payload = {
          browserToken: ''
        }
        this.roleService.GetAllRoles(payload).subscribe((res:any)=>{
        if(res.data.responseStatus.status === 'success'){
          this.store.dispatch(getAllRoleSuccess({ roleList: res.data.data.roleMasterList, count:res.data.data.count }))
          this.GetAllUsers()
        }
      })
        // this.RefreshData();
        this.isSelectedRoleList = true;
      }
      else {
        this.isSelectedRoleList = false;
        this.GetAwatingUserListData();
      }
    })

     this.roleForm.get('selectAllOrNot')?.valueChanges.subscribe((res) => {
      let selectedCount = 0;
          this.awatingCheckerApprovalUserList.forEach(user => {
            if(user.makerUserId!=this.currentUserLoggedInId && user.userId!=this.currentUserLoggedInId )
            {
                user["isCheckBoxSelected"]=res;
                if (res) selectedCount++;

            }

        });
        const remarkControl = this.roleForm.get('remark');

        if (res && selectedCount > 1) {
          remarkControl?.enable();
          remarkControl?.markAsTouched();
          remarkControl?.markAsDirty();
          remarkControl?.updateValueAndValidity();
          
        } else {
          remarkControl?.disable();
          
        }
     })

     this.store.select(selectUser).subscribe((uRole: any) => {
      this.currentUserLoggedInId = uRole?.userId || '';
      // console.log(this.currentUserLoggedInId);
    });
    this.isTango = process.env['TZ_UM_TANGO']
  }
  
  preventLeadingSpace(event: KeyboardEvent): void {
  const input = (event.target as HTMLInputElement);
  if (event.key === ' ' && input.selectionStart === 0) {
    event.preventDefault(); 
  }
}

  GetAllUsers() {
   this.getAllUserSubscription=this.roleService.GetAllUsers().subscribe((res: any) => {
      if (res.data.data.usersList.length > 0) {
        this.allUsersList = res.data.data.usersList;
      }
    })
  }

  RefreshData() {
    // this.nzNotificationSerivce.remove();
    let payload = {
      browserToken: ''
    }
    if (this.isSelectedRoleList) {
      this.roleService.GetAllRoles(payload).subscribe((res:any)=>{
        if(res.data.responseStatus.status === 'success'){
          this.store.dispatch(getAllRoleSuccess({ roleList: res.data.data.roleMasterList, count:res.data.data.count }))
          this.GetAllUsers()
        }
      })
    }
    else {
      this.store.dispatch(getAllAwatingCheckerApprovalData({ payload: payload }));
      this.roleForm.get('selectAllOrNot')?.setValue(false);

    }

  }

  SetValue() {
    this.roleForm.get('selectedValue')?.setValue('Awating Checker Approval');
  }

  GetAwatingUserListData() {
    let payload = {
      browserToken: ''
    }
    this.store.dispatch(getAllAwatingCheckerApprovalData({ payload: payload }));
    this.actions$.pipe(
    ofType(getAllAwatingCheckerApprovalDataSuccess),
    take(1) 
  ).subscribe(() => {
    this.hasMultipleSelectableRows();
  });
  }

  PrepareDataForRoleCsv() {
    let headers = [];
    const csvRows: string[] = [];
    csvRows.push('UM Roles Report');
    // Add header row

    if (this.isSelectedRoleList) {
      headers = [
        'Sr.No',
        'Application Name',
        'Role Name',
        'Description',
        'Users',
      ];
      csvRows.push(headers.join(','));
      this.roleData.forEach((item: any, index: any) => {
        const row = [
          index + 1,
          item.appName,
          item.roleName,
          item.roleDescription,
          item.userCount
        ];
        // Add data rows

        const escaped = row.map((val) => `"${String(val).replace(/"/g, '""')}"`);
        csvRows.push(escaped.join(','));
      });
    }
    else {
      headers = ['Sr.No', 'Application Name', 'User Name', 'Role Granted', 'Role Revoked', 'Action Taken', 'Maker Date & Time', 'Pending Since'];
      csvRows.push(headers.join(','));
      this.awatingCheckerApprovalUserList.forEach((item: any, index: any) => {
        const row = [
          index + 1,
          item.appName,
          item.userName,
          item.userRoleGranted[0],
          item.userRoleRevoked,
          item.actionTaken,
          this.datePipe.transform(item.makerDateTime, 'dd-MM-yyyy hh:mm a'),
          item.pendingSince == -1 ? 'today': item.pendingSince == 1 ? item.pendingSince+' day':item.pendingSince+' days'
        ];
        const escaped = row.map((val) => `"${String(val).replace(/"/g, '""')}"`);
        csvRows.push(escaped.join(','));
      });
    }

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RolesAudit_${this.authService.getFormattedDate()}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  DownloadCSV() {
    this.PrepareDataForRoleCsv();
  }

 

  applyFilter() {
    if (this.roleForm.get('search')?.value != null) {
      const searchText = this.roleForm.get('search')?.value?.toLowerCase() ?? '';
       let lovValue = this.roleForm.get('selectedValue')?.value;
       switch (lovValue) {
        case 'Role List':
              this.filteredRoles = this.roleData.filter(item =>
              [item.appName, item.roleName, item.roleDescription, item.userCount].some(val =>
                String(val).toLowerCase().includes(searchText)
              )
            );          
            break;
        case 'Awating Checker Approval':
              this.pendingfilteredRoles = this.awatingCheckerApprovalUserList.filter(item =>
              [item.appName, item.actionTaken, item.makerAction, item.makerDateTime,item.pendingSince,item.userRoleGranted,item.userRoleRevoked].some(val =>
                String(val).toLowerCase().includes(searchText)
              )
            );           
            break;
       }
      
    }

  }

  CloseRoleAuditModal() {
    this.isShowRoleAuditModal = false;
  }
  // OpenRoleAuditModal(data: any) {
  //   this.editableSelectedRole = data.roleName;
  //   this.editableRoleId = data.roleId;
  //   this.isShowRoleAuditModal = true;
  // }

  GetUsersByRoleId(data: any) {
    this.editableSelectedRole = data.roleName;
    this.editableRoleId = data.roleId;
    let payload = {
      roleId: data.roleId
    }
   this.getUserRoleByIdSubscription=this.roleService.GetUsersByRoleId(payload).subscribe((res: any) => {
    if(res.data.responseStatus.status === 'success'){
      if (res.data.data?.usersList.length > 0) {
        this.roleWiseUserList = res.data.data.usersList;
        this.selectedUsersByRole = this.roleWiseUserList.filter((single: any) => single.hasRole == 1).map((single: any) => single.userId);
      }
      this.isShowRoleUpdateModal = true;

    }
      
    })
  }

  UpdateRole() {
    const payload = {
      newUsers: [],
      deletedUsers: [],
      roleId: [this.editableRoleId],
      checkerAction: ''
    };

    // Current selected user IDs
    const selectedIds: number[] = this.selectedUsersByRole;

    // Existing user IDs with the role
    const existingIds: number[] = this.roleWiseUserList
      .filter(user => user.hasRole === 1)
      .map(user => user.userId);

    // Use Set for faster lookup
    const selectedSet = new Set(selectedIds);
    const existingSet = new Set(existingIds);

    // Users to delete: were in existing but not in selected
    const deletedUsers: any = existingIds.filter(id => !selectedSet.has(id));

    // Users to add: are in selected but not in existing
    const newUsers: any = selectedIds.filter(id => !existingSet.has(id));

    if (deletedUsers.length === 0 && newUsers.length === 0) {
    this.nzNotificationSerivce.remove();
    this.nzNotificationSerivce.info("Information", "No changes detected. Please modify the selection before saving.");
    return;
  }

    // Assign to payload
    payload.deletedUsers = deletedUsers;
    payload.newUsers = newUsers;
   this.updateRoleToUserSubscription=this.roleService.UpdateRoleToUsers(payload).subscribe((res:any)=>{
            if(res.data.responseStatus.status=="success" && res.data.responseStatus.message)
            { 
                this.nzNotificationSerivce.remove();
                this.nzNotificationSerivce.success("Success",res.data.responseStatus.message);
            }
            else{
              this.nzNotificationSerivce.remove();
                this.nzNotificationSerivce.info("Information",res.data.responseStatus.message);
            }
              this.isShowRoleUpdateModal = false;
              this.RefreshData();
    })

  }

  CloseRoleUpdateModal() {
    this.isShowRoleUpdateModal = false;
    this.editableSelectedRole = "";
  }

  CloseRoleAuditModalForPendingCheckerApproval() {
    this.isShowRoleAuditModalForPendingCheckerApproval = false;
    this.userActionsTrackerList = [];
  }

  AuditTrialForCheckerApprovalList(data: any) {
    this.editableSelectedRole = data.userName;
    let payload = {
      roleId: data.roleId,
      userName: data.userName
    }
   this.auditTrialCheckerApprovalSubscription=this.roleService.GetUserRolesHistoryAuditForChecker(payload).subscribe((res: any) => {
    if(res.data.responseStatus.status === 'success'){
      if (res.data?.data.UserActionsTrackerList.length > 0) {
        this.userActionsTrackerList = res.data?.data.UserActionsTrackerList;
      }
      this.isShowRoleAuditModalForPendingCheckerApproval = true;

    }
    if(res.data.responseStatus.status === 'failed'){
     this.nzNotificationSerivce.remove();
     this.nzNotificationSerivce.info('Information',res.data.responseStatus.message)

    }
    })
  }

  OpenRoleAuditModal(data: any) {
    this.editableSelectedRole = data.roleName;
    this.editableRoleId = data.roleId;
    let payload = {
      roleId: data.roleId,
    }
   this.auditTrialCheckerApprovalSubscription=this.roleService.GetUserRolesHistoryAudit(payload).subscribe((res: any) => {
    if(res.data.responseStatus.status === 'success'){
      if (res.data?.data.UserActionsTrackerList.length > 0) {
        this.roleAuditData = res.data?.data.UserActionsTrackerList;
        this.isShowRoleAuditModal = true;
      }
    }else{
     this.nzNotificationSerivce.remove();
     this.nzNotificationSerivce.info('Information',res.data.responseStatus.message)
    }
    })
  }
  CheckAllSelectedOrNot(checkboxSelect : boolean)
  {
      // let isAllSelected=this.awatingCheckerApprovalUserList.every((single)=>single.isCheckBoxSelected==true);
      // if(isAllSelected)
      // {
      //     this.roleForm.get('selectAllOrNot')?.setValue(true);
      // }
      // else{
      //     this.roleForm.get('selectAllOrNot')?.setValue(false);
      // }
      this.isMoreThenOneRecordSelected(checkboxSelect);
  }

  ApproveReject(data:any={},checkerAction="",isFromApprovedFromAll=false)
  { 
      let payload={};
      
      if(isFromApprovedFromAll==false)
      {
        payload={
          newUsers:[data.userId],
          deletedUsers:[],
          userId:[data.userId],
         checkerAction:checkerAction,
          checkerRemarks:data.remarks,
          browserToken:''
        }
      }
      else{
         payload={
          newUsers:this.awatingCheckerApprovalUserList.filter((single)=>single.isCheckBoxSelected==true).map((single)=>single.userId),
          deletedUsers:[],
          userId:this.awatingCheckerApprovalUserList.filter((single)=>single.isCheckBoxSelected==true).map((single)=>single.userId),
          checkerAction:checkerAction,
          checkerRemarks:this.roleForm.get('remark')?.value,
          browserToken:''
        }
      }

     this.updateRoleToUserSubscription=this.roleService.UpdateRoleToUsers(payload).subscribe((res:any)=>{
          if(res.data?.responseStatus.status=="success")
          {
              this.nzNotificationSerivce.remove();
              this.nzNotificationSerivce.success('Success',res.data?.responseStatus.message);
              this.roleForm.get('selectAllOrNot')?.setValue(false);
              this.GetAwatingUserListData();  
              this.setOfCheckedItems.clear();
              this.checked = false;
              this.indeterminate = false;

          }
          else {
              this.nzNotificationSerivce.remove();
             this.nzNotificationSerivce.info('Information',res.data?.responseStatus.message);
          }
          this.setOfCheckedItems.clear();
              this.checked = false;
              this.indeterminate = false;
          if(isFromApprovedFromAll){
            this.roleForm.get('remark')?.setValue('');
          }
          // if(isFromApprovedFromAll)
            // this.roleForm.reset();
                // this.roleForm.get('remark')?.setValue('');

                // if (isFromApprovedFromAll) {
                //   Object.keys(this.roleForm.controls).forEach(key => {
                //     const control = this.roleForm.get(key);
                //     if (control?.enabled) {
                //       control.reset(); // resets only enabled controls
                //     }
                //   });
                // }

      })
  }
  isApproveRejectDisabled(): boolean {
  const noneSelected = !this.awatingCheckerApprovalUserList.some(
    single => single.isCheckBoxSelected
  );
  return noneSelected;
}

  isMoreThenOneRecordSelected(checkboxSelect : boolean){
    const selectedData = this.awatingCheckerApprovalUserList.filter(single => single.isCheckBoxSelected==true);
    console.log(selectedData);    
    if(selectedData.length>1)
    {
      this.roleForm.get('remark')?.enable();
    }
    else{
      if(checkboxSelect){
        this.nzNotificationSerivce.remove();
      this.nzNotificationSerivce.warning('Alert','Please Enter Remark')
      }
      
      this.roleForm.get('remark')?.disable();
      // this.roleForm.get('remark')?.setValue('');
    }
  }
      hasMultipleSelectableRows() {
        const eligibleRows: any[] = [];

        this.awatingCheckerApprovalUserList.forEach(data => {
          if (
            data.makerUserId !== this.currentUserLoggedInId &&
            data.userId !== this.currentUserLoggedInId
          ) {
            eligibleRows.push(data);
          }
        });

        this.isSelectAllDisabled = eligibleRows.length >= 2;
        if(this.isSelectAllDisabled) {
          this.roleForm.get('selectAllOrNot')?.enable();
        }else{
          this.roleForm.get('selectAllOrNot')?.disable();
        }
        this.cdr.detectChanges();
      }
isActionDisabled(data: any): boolean {
  return  !data.remarks || data.remarks.length < 5 ;
}
  noOnlyWhitespace(control: AbstractControl): ValidationErrors | null {
  const value = control.value || '';
  return value.trim().length === 0 ? { whitespace: true } : null;
}

  isRemarkIsDisabled()
  {
    const selectedData = this.awatingCheckerApprovalUserList.filter(single => single.isCheckBoxSelected==true);
    if(selectedData.length>1)
    {
      return true;
    }
    else{
      return false;
    }
  }

  onAllChecked(checked: boolean): void {
  this.awatingCheckerApprovalUserList
    .filter(user => user.makerUserId !== this.currentUserLoggedInId && user.userId !== this.currentUserLoggedInId)
    .forEach(({ userId }) => this.updateCheckedSet(userId, checked));
  this.refreshCheckedStatus();
}

updateCheckedSet(userId: number, checked: boolean): void {
  const item = this.awatingCheckerApprovalUserList.find(i => i.userId === userId);
  if (!item) return;

  if (checked) {
    this.setOfCheckedItems.add(userId);
  } else {
    this.setOfCheckedItems.delete(userId);
  }

}

  refreshCheckedStatus(): void {
  const listOfEnabledData = this.awatingCheckerApprovalUserList.filter(user => user.makerUserId !== this.currentUserLoggedInId && user.userId !== this.currentUserLoggedInId);
  this.checked = listOfEnabledData.every(({ userId }) => this.setOfCheckedItems.has(userId));
  this.indeterminate = listOfEnabledData.some(({ userId }) => this.setOfCheckedItems.has(userId)) && !this.checked;
}

   onItemChecked(userId: number, checked: boolean): void {
    this.updateCheckedSet(userId, checked);
    this.refreshCheckedStatus();
    if (checked) {
    const user = this.awatingCheckerApprovalUserList.find(u => u.userId === userId);
    if (user && (!user.remarks || user.remarks.trim().length < 5 && this.setOfCheckedItems.size <= 1)) {
      this.nzNotificationSerivce.remove();
      this.nzNotificationSerivce.warning('Alert','Please Enter Remark')
    }
  }
  }

  actionAfterComment(currentAction: any) {
    this.currentAction = currentAction;
    const checkedIdArr = [...this.setOfCheckedItems];

    if (checkedIdArr.length > 0) {
      const modalRef = this.modal.create({
        nzContent: CheckerRemarksComponent,
        nzTitle: 'Add Remarks',
        nzOkText: currentAction === 'Approved' ? 'Approve' : 'Reject',
        nzCancelText: null,
        nzWidth: '30%',
        nzMaskClosable: false,
        nzBodyStyle: { height: '30vh', overflowY: 'scroll' },
        nzOnOk: () => {
          const modalComponent = modalRef?.getContentComponent();
          const checkerRemarks = modalComponent.commentFrm.get('custRemark')?.value;

          if (checkerRemarks !== '' && modalComponent.commentFrm.valid) {
            const savePayload = {
              newUsers:checkedIdArr,
              deletedUsers:[],
              userId:checkedIdArr,
              checkerAction:currentAction,
              checkerRemarks:checkerRemarks

            };

            this.roleService.UpdateRoleToUsers(savePayload).subscribe((response: any) => {
              if (response.responseStatus.status === 'success') {
                
                this.nzNotificationSerivce.remove();
                this.nzNotificationSerivce.success('Success', response.responseStatus.message);
                this.GetAwatingUserListData();
              }else{
                this.nzNotificationSerivce.remove();
                this.nzNotificationSerivce.error('Error', response.responseStatus.message);
              }
              this.setOfCheckedItems.clear();
              this.checked = false;
              this.indeterminate = false;

            });

            return true;
          } else {
            this.nzNotificationSerivce.remove();
            this.nzNotificationSerivce.warning('Alert', 'Please Enter Minimum 5 Characters Remark', { nzDuration: 5000 });
            modalComponent.commentFrm.get('custRemark')?.markAsDirty();
            return false;
          }
        }
      });
    } else {
      this.nzNotificationSerivce.remove();
      this.nzNotificationSerivce.warning("Alert", 'Please Select at least One Request');
    }
  }
  
}

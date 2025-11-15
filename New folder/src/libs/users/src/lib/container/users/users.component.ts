import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { UsersService } from '../../services/users.service';
import { select, Store } from '@ngrx/store';
import { getActiveUsers, getAllUsers, getUserDetailsAuditList, getUserDetailsPendingList } from '../../+state/users.actions';
import { debounceTime, distinctUntilChanged, map, Observable, Subscription } from 'rxjs';
import { BulkUserResponseModel, RoleListResponseModel, UserAuditResponseModel, usersList } from '../../+state/users.models';
import { selectGetAllUsers, userDetailsCount } from '@tz_um/users';
import { AbstractControl, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import dayjs from 'dayjs';
import { AuthService, selectUser, selectUserData, UserData } from '@auth';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { NzModalService } from 'ng-zorro-antd/modal';
import { UsersTableComponent } from '../../components/users-table/users-table.component';
import { alphanumericInput, capAlpha, emailInput, emailInputMask, mobileNumberMask } from '@shared';
import { Md5 } from 'md5-typescript';
import { CheckerRemarksComponent } from 'src/libs/shared/src/lib/components/checker-remarks/checker-remarks.component';


@Component({
  selector: 'lib-users',
  standalone: false,
  templateUrl: './users.component.html',
  styleUrl: './users.component.less',
})

export class UsersComponent implements OnInit, OnDestroy {
  usersList$: Observable<usersList[]>;
  usersList: Array<usersList> = new Array<usersList>();
  cloneUsersList: Array<usersList> = new Array<usersList>();
  selected: string = 'active';
  pendingCheckerApprovalCount$: Observable<number>;
  userForm!: FormGroup;
  createUserForm!: FormGroup;
  userloginData!: UserData | any;
  originalEditUserData: any = null;
  selectedRolesForUser:any
  selectAllLabel = 'Select All';
  isUamSelected = false;
  emailInputMask = emailInputMask;
  mobileNumberMask = mobileNumberMask;
  alphanumericInput = alphanumericInput;
  emailInput=emailInput
  capAlpha = capAlpha
  setOfCheckedId: Set<number> = new Set<number>();
  checkerRemarks = '';
  checkerAction = '';
  currentAction = '';
  checked = true;
  userMfaTwoFactorList: any[] = [];
  originalUserMfaTwoFactorList: any[] = [];



  public currentLoggedInUserId: number = 0;
  public unSubscribeUserDataSubscription!: Subscription;
  public isShowCreateUserModal: boolean = false;
  public createUserDataSubscription!: Subscription;
  public departmentData: any = [];
  public isShowBulkTable: boolean = false;
  public blockUnBlockButtonEnabled: boolean = false;
  bulkUserData: Array<BulkUserResponseModel> = new Array<BulkUserResponseModel>();
  public uploadFileName: string = "";
  public isEditModeOpenForCreateUser: boolean = false;
  public roleList: Array<RoleListResponseModel> = new Array<RoleListResponseModel>();
  public passwordVisible: boolean = false;
  public currentEditUserId: number = 0;
  public isEditModeOpenCheckerForm:boolean=false;
  public currentUserEditData:any={};
  @ViewChild('userTableComponent') userTableComponent!: UsersTableComponent;
  public getUserDetailsSubscription!:Subscription;
  public createUserExcelSubscription!:Subscription;
  public unLockUserSubscription!:Subscription;
  public blockUserSubscription!:Subscription;
  public uploadFileSubscription!:Subscription;
  public getDeptSubscription!:Subscription;
  public checkerActionForUserSubscription!:Subscription;
  public createUserSubscription!:Subscription;
  public unBlockUserSubscription!:Subscription;
  public downloadExcelSubscription!:Subscription;

  highlightFields: { [key: string]: boolean } = {};

// TrackerKey → FormControlName mapping
 trackerToFormControlMap: { [key: string]: string[] } = {
  SuperAdmin: ['isSuperAdmin'],
  Blocked: ['isBlocked'],
  unBlocked: ['isBlocked'],
  Role: ['selectedRoles'],
  Department: ['deptName'],
  Created: ['makerAction'],  
  UnLocked: ['isLocked'],
  Email: ['emailId', ],
  Disable: ['isDisabled'],
  Mobile: ['mobileNo', ],
  Password: ['password'],
  UserName: ['userName']
};
  isTango : any


  ngOnInit(): void {
    this.userForm = new FormGroup({
      typeOfUser: new FormControl('active'),
      typeOfFilterUser: new FormControl('allusers'),
      searchText: new FormControl(''),
      dateRange: new FormControl(''),
      checkerRemarks: new FormControl({ value: '', disabled: true }, [Validators.minLength(5),Validators.maxLength(50)])
    })

    this.createUserForm = new FormGroup({
      userName: new FormControl('',[Validators.required]),
      empId: new FormControl('',[Validators.required]),
      password: new FormControl(''),
      checkEmail: new FormControl(false),
      emailId: new FormControl('', [this.multipleEmailValidator,Validators.required]),
      checkMobNo: new FormControl(false),
      mobileNo: new FormControl( '' ,[Validators.required]),
      deptName: new FormControl('' ,[Validators.required]),
      isBlocked: new FormControl(false),
      isSuperAdmin: new FormControl(false),
      isDisabled: new FormControl(false),
      isLocked: new FormControl(false),
      selectedRoles: new FormControl([]),
      makerAction: new FormControl({ value: '', disabled: true }),
      makerDetails: new FormControl({ value: '', disabled: true }),
      makerDateTime: new FormControl({ value: '', disabled: true }),
      checkerAction:new FormControl('',),
      checkerRemarks:new FormControl('',)
    });
    this.store.dispatch(getActiveUsers());
    this.userForm.get('typeOfUser')?.valueChanges.subscribe((res) => {
      if (res == 'audit') {
        this.userForm.get('dateRange')?.setValue([new Date(), new Date()]);
      }
      this.filterdUsers();
    })

    this.unSubscribeUserDataSubscription = this.usersList$.subscribe((res) => {
      // console.log(res);
      this.usersList = res;
      this.usersList = res.map(user => ({
        ...user,
        isSelected: false
      }));
      this.cloneUsersList = res;
      if (res.length == 0 && this.userForm.get('typeOfUser')?.value == "pending") {
        this.nzNotificationService.remove();
        this.nzNotificationService.info('Information', "No Record Found.");
        // this.userForm.get('typeOfUser')?.setValue('all');
      }
      else if (res.length == 0 && this.userForm.get('typeOfUser')?.value == "audit") {
        this.nzNotificationService.remove();
        this.nzNotificationService.info('Information', "No Record Found.");
      }
    })
    // Apply Filter on Change Search Text
    this.userForm.get('searchText')?.valueChanges.pipe(debounceTime(200), distinctUntilChanged()).subscribe(() => {
      this.ApplyFilter();
    });

    this.store.select(selectUser).subscribe((uRole: any) => {
      this.currentLoggedInUserId = uRole?.userId || '';

    });

    //Type of filter Change
    this.userForm.get('typeOfFilterUser')?.valueChanges.subscribe((res) => {
      this.nzNotificationService.remove();
      if (res == 'allusers') {
        this.usersList = this.cloneUsersList;
      }
      else if (res == 'blocked') {
        this.usersList = this.cloneUsersList.filter((single) => single.isBlocked == 1);
      }
      else if (res == 'locked') {
        this.usersList = this.cloneUsersList.filter((single) => single.isLocked == 1);
      }
      else if (res == 'disabled') {
        this.usersList = this.cloneUsersList.filter((single) => single.isDisabled == 1);
      }
      if (this.usersList.length == 0) {
        this.nzNotificationService.remove();
        this.nzNotificationService.info('Information', 'No Record Found.');
      }
    })

     

    this.createUserForm.get('checkMobNo')?.valueChanges.subscribe(enabled => {
      const mobileControl = this.createUserForm.get('mobileNo');
      if (enabled) {
        mobileControl?.enable();
        this.setMobileValidation();
      } else {
        mobileControl?.disable();
        // mobileControl?.reset();
       mobileControl?.clearValidators();
      }
    });
    this.createUserForm.get('checkEmail')?.valueChanges.subscribe(enabled => {
      const emailControl = this.createUserForm.get('emailId');
      if (enabled) {
        emailControl?.enable();
        this.setEmailValidation();
      } else {
        emailControl?.disable();
        // mobileControl?.reset();
       emailControl?.clearValidators();
      }
    });
    

    this.createUserForm.get('isDisabled')?.valueChanges.subscribe((res) => {
      if (res === true) {
        Object.keys(this.createUserForm.controls).forEach(controlName => {
          if (controlName === 'isDisabled') {
            this.createUserForm.get(controlName)?.enable({ emitEvent: false });
          } else {
            if (controlName !== 'checkerAction' && controlName !== 'checkerRemarks' ) {
            this.createUserForm.get(controlName)?.disable({ emitEvent: false });
          }
            // this.createUserForm.get(controlName)?.disable({ emitEvent: false });
          }
        });
      } else {
        Object.keys(this.createUserForm.controls).forEach(controlName => {
          if (controlName !== 'checkEmail' && controlName !== 'empId' && controlName !== 'checkMobNo' && controlName !== 'mobileNo' && controlName !== 'emailId') {
            this.createUserForm.get(controlName)?.enable({ emitEvent: false });
          }
        });
      }
    });

    this.store.select(selectUserData).subscribe((res) => {
      this.userloginData = res
    });
    if (this.userloginData.isDeptMandatory !== 'Y') {
      const deptControl = this.createUserForm.get('deptName')
      deptControl?.clearValidators();
    } 
    if (this.userloginData.isDeptMandatory !== 'Y') {
      const deptControl = this.createUserForm.get('deptName')
      deptControl?.clearValidators();
    } 
    this.setupSearchResetOnUserTypeChange();
    this.setupRoleSelectListener();
    this.setOfCheckedId.clear();

//     this.createUserForm.get('checkMobNo')?.valueChanges.subscribe((isChecked) => {
//   if (isChecked) {
//     this.createUserForm.get('mobileNo')?.enable();
//   } else {
//     this.createUserForm.get('mobileNo')?.disable();
//   }
// });
  this.isTango = process.env['TZ_UM_TANGO']
  }
  
  onCheckMobNoChange(enabled: boolean): void {
    const mobileControl = this.createUserForm.get('mobileNo');
    
    if (enabled) {
      mobileControl?.enable();
      this.setMobileValidation();
    } else {
      mobileControl?.disable();
      mobileControl?.reset();
      mobileControl?.clearValidators();
    }
  }

  filterdUsers() {
    this.cloneUsersList = [];
    this.usersList = [];
    this.setOfCheckedId.clear();
    this.userForm.get('searchText')?.reset('');
    this.userForm.get('typeOfFilterUser')?.setValue('allusers', { emitEvent: false });
    if (this.userForm.get('typeOfUser')?.value === 'all') {
      const payload = {
        type: 'all'
      }
      this.store.dispatch(getAllUsers({ userType: payload }));

    }
    else if (this.userForm.get('typeOfUser')?.value === 'active') {
      // this.nzNotificationService.remove();
      this.store.dispatch(getActiveUsers());
    }
    else if (this.userForm.get('typeOfUser')?.value === 'pending') {
      this.nzNotificationService.remove();
      this.store.dispatch(getUserDetailsPendingList())
    }
    else if (this.userForm.get('typeOfUser')?.value === 'audit') {
      // this.nzNotificationService.remove();
      // this.GetAuditData();
    }
  }

  GetAuditData() {
    const payload: any = {
      fromDate: this.userForm.get('dateRange')?.value[0] ? dayjs(this.userForm.get('dateRange')?.value[0]).format('DD-MM-YYYY') : '',
      toDate: this.userForm.get('dateRange')?.value[1] ? dayjs(this.userForm.get('dateRange')?.value[1]).format('DD-MM-YYYY') : '',
      browserToken: '',
      type: "allAudit"
    }
    this.store.dispatch(getUserDetailsAuditList({ userType: payload }))
  }

  constructor(
    private store: Store,
    private nzNotificationService: NzNotificationService,
    private userService: UsersService,
    private modal: NzModalService,
    private authService:AuthService
  ) {
    this.usersList$ = this.store.pipe(select(selectGetAllUsers));
    this.pendingCheckerApprovalCount$ = this.store.pipe(select(userDetailsCount));
  }
  ngOnDestroy(): void {
    this.unSubscribeUserDataSubscription?.unsubscribe();
    this.getUserDetailsSubscription?.unsubscribe();
    this.createUserExcelSubscription?.unsubscribe();
    this.unLockUserSubscription?.unsubscribe();
    this.blockUserSubscription?.unsubscribe();
    this.uploadFileSubscription?.unsubscribe();
    this.getDeptSubscription?.unsubscribe();
    this.checkerActionForUserSubscription?.unsubscribe();
    this.createUserSubscription?.unsubscribe();
    this.unBlockUserSubscription?.unsubscribe();
    this.downloadExcelSubscription?.unsubscribe();
    this.createUserForm?.reset();
  }
  RefreshData() {

  }
  setupSearchResetOnUserTypeChange(): void {
    this.userForm.get('typeOfUser')?.valueChanges.subscribe(() => {
      this.userForm.get('searchText')?.reset('');
      this.userForm.get('typeOfFilterUser')?.setValue('allusers', { emitEvent: false });
    });
  
    this.userForm.get('typeOfFilterUser')?.valueChanges.subscribe(() => {
      this.userForm.get('searchText')?.reset('');
    });
  }
  DownloadCSV() {
    this.PrepareDataForRoleCsv();
  }

  // PrepareDataForRoleCsv() {
  //   let headers = [];
  //   const csvRows: string[] = [];
  //   let downloadFileName = "";
  //   // Add header row

  //   if (this.userForm.get('typeOfUser')?.value == 'active' || this.userForm.get('typeOfUser')?.value == 'all') {
  //     headers = ['SR.NO', 'EMP ID', 'USER NAME', 'EMAIL ID', 'MOBILE NUMBER', 'DEPARTMENT NAME', 'BLOCKED', 'LOCKED', 'DISABLED']
  //     downloadFileName = "UserAudit";
  //     csvRows.push("UM Audit Report");
  //     csvRows.push("");
  //     csvRows.push("");
  //     csvRows.push(headers.join('|'));
  //     this.cloneUsersList.forEach((item: any, index: any) => {
  //       const row = [
  //         index + 1,
  //         item.empId,
  //         item.userName,
  //         item.emailId,
  //         item.mobileNo ? item.mobileNo : '',
  //         item.deptName ? item.deptName : '',
  //         item.isBlocked == 0 ? 'No' : 'Yes',
  //         item.isLocked == 0 ? 'No' : 'Yes',
  //         item.isDisabled == 0 ? 'No' : 'Yes'
  //       ];
  //       // Add data rows

  //       const escaped = row.map((val) => `"${String(val).replace(/"/g, '""')}"`);
  //       csvRows.push(escaped.join('|'));
  //     });
  //   }
  //   else if (this.userForm.get('typeOfUser')?.value == 'audit') {
  //     headers = ['SR.NO', 'EMP ID', 'USER NAME', 'EMAIL ID', 'MOBILE NUMBER', 'DEPARTMENT NAME', 'BLOCKED', 'LOCKED', 'DISABLED', 'ACTION', 'MAKER DETAILS', 'MAKER DATE & TIME', 'CHECKER DETAILS', 'CHECKER DATE & TIME', 'CHECKER ACTION']
  //     downloadFileName = "UserAudit";
  //     csvRows.push("UM Audit Report");
  //     csvRows.push("");
  //     csvRows.push("");
  //     csvRows.push(headers.join('|'));
  //     this.cloneUsersList.forEach((item: any, index: any) => {
  //       const row = [
  //         index + 1,
  //         item.empId,
  //         item.userName,
  //         item.emailId,
  //         item.mobileNo ? item.mobileNo : '',
  //         item.deptName ? item.deptName : '',
  //         item.isBlocked == 0 ? 'No' : 'Yes',
  //         item.isLocked == 0 ? 'No' : 'Yes',
  //         item.isDisabled == 0 ? 'No' : 'Yes',
  //         item.lastAction,
  //         item.checkerUserName + "-" + item.checkerUserRole,
  //         dayjs(new Date(item.makerDateTime)).format('DD-MM-YYYY hh:mm A'),
  //         item.checkerAction == 0 ? 'Pending' : item.checkerAction == 1 ? 'Approved' : 'Rejected',
  //       ];
  //       // Add data rows

  //       const escaped = row.map((val) => `"${String(val).replace(/"/g, '""')}"`);
  //       csvRows.push(escaped.join('|'));
  //     });
  //   }
  //   else {
  //     headers = ['SR.NO', 'EMP ID', 'USER NAME', 'BLOCKED', 'LOCKED', 'DISABLED', 'ACTION', 'MAKER DETAILS', 'MAKER DATE & TIME', 'PENDING SINCE']
  //     downloadFileName = "UserAudit";
  //     csvRows.push("UM Audit Report");
  //     csvRows.push("");
  //     csvRows.push("");
  //     csvRows.push(headers.join('|'));
  //     this.cloneUsersList.forEach((item: any, index: any) => {
  //       const row = [
  //         index + 1,
  //         item.empId,
  //         item.userName,
  //         item.isBlocked == 0 ? 'No' : 'Yes',
  //         item.isLocked == 0 ? 'No' : 'Yes',
  //         item.isDisabled == 0 ? 'No' : 'Yes',
  //         item.lastAction,
  //         item.makerEmpId + "-" + item.makerUserName + item.makerUserRole,
  //         dayjs(new Date(item.makerDateTime)).format('DD-MM-YYYY hh:mm A'),
  //         item.pendingSince == -1 ? 'Today' : item.pendingSince == 1 ? item.pendingSince + ' Day' : item.pendingSince + ' Days'
  //       ];
  //       // Add data rows

  //       const escaped = row.map((val) => `"${String(val).replace(/"/g, '""')}"`);
  //       csvRows.push(escaped.join('|'));
  //     });
  //   }
  //   const csvContent = csvRows.join('\n');
  //   const blob = new Blob([csvContent], { type: 'text/csv' });
  //   const url = window.URL.createObjectURL(blob);
  //   const a = document.createElement('a');
  //   a.href = url;
  //   a.download = `${downloadFileName}_${this.authService.getFormattedDate()}.csv`;
  //   a.click();
  //   window.URL.revokeObjectURL(url);
  // }

  PrepareDataForRoleCsv(): void {
    if (!this.cloneUsersList || this.cloneUsersList.length === 0) {
      this.nzNotificationService.remove();
      this.nzNotificationService.info('Information', 'No data found.');
      return;
    }
  
    const typeOfUser = this.userForm.get('typeOfUser')?.value;
    let csvData: any[] = [];
    const filename = "UserAudit";
  
    if (typeOfUser === 'active' || typeOfUser === 'all') {
      csvData = this.cloneUsersList.map((item: any, index: number) => ({
        'SR.NO': index + 1,
        [this.isTango === 'apple' ? 'DOMAIN ID' : 'EMP ID']: item.empId || '',
        'USER NAME': item.userName || '',
        'EMAIL ID': item.emailId || '',
        'MOBILE NUMBER': item.mobileNo || '',
        'DEPARTMENT NAME': item.deptName || '',
        'BLOCKED': item.isBlocked == 0 ? 'No' : 'Yes',
        'LOCKED': item.isLocked == 0 ? 'No' : 'Yes',
        'DISABLED': item.isDisabled == 0 ? 'No' : 'Yes',
      }));
    } else if (typeOfUser === 'audit') {
      csvData = this.cloneUsersList.map((item: any, index: number) => ({
        'SR.NO': index + 1,
        [this.isTango === 'apple' ? 'DOMAIN ID' : 'EMP ID']: item.empId || '',
        'USER NAME': item.userName || '',
        'EMAIL ID': item.emailId || '',
        'MOBILE NUMBER': item.mobileNo || '',
        'DEPARTMENT NAME': item.deptName || '',
        'BLOCKED': item.isBlocked == 0 ? 'No' : 'Yes',
        'LOCKED': item.isLocked == 0 ? 'No' : 'Yes',
        'DISABLED': item.isDisabled == 0 ? 'No' : 'Yes',
        'ACTION': item.lastAction || '',
        'MAKER DETAILS': `${item.checkerUserName || ''}-${item.checkerUserRole || ''}`,
        'MAKER DATE & TIME': dayjs(item.makerDateTime).format('DD-MM-YYYY hh:mm A') || '',
        'CHECKER ACTION': item.checkerAction === 0 ? 'Pending' : item.checkerAction === 1 ? 'Approved' : 'Rejected',
      }));
    } else {
      csvData = this.cloneUsersList.map((item: any, index: number) => ({
        'SR.NO': index + 1,
        [this.isTango === 'apple' ? 'DOMAIN ID' : 'EMP ID']: item.empId || '',
        'USER NAME': item.userName || '',
        'BLOCKED': item.isBlocked == 0 ? 'No' : 'Yes',
        'LOCKED': item.isLocked == 0 ? 'No' : 'Yes',
        'DISABLED': item.isDisabled == 0 ? 'No' : 'Yes',
        'ACTION': item.lastAction || '',
        'MAKER DETAILS': `${item.makerEmpId || ''}-${item.makerUserName || ''}${item.makerUserRole || ''}`,
        'MAKER DATE & TIME': dayjs(item.makerDateTime).format('DD-MM-YYYY hh:mm A') || '',
        'PENDING SINCE': item.pendingSince === -1
          ? 'Today'
          : item.pendingSince === 1
          ? `${item.pendingSince} Day`
          : `${item.pendingSince} Days`,
      }));
    }
  
    const headers = Object.keys(csvData[0]).join(',');
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      encodeURIComponent(
        headers + '\n' + csvData.map(row => Object.values(row).join(',')).join('\n')
      );
  
    const now = new Date();
    const datePart = now.toLocaleDateString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).replace(/\//g, '-');
  
    const timePart = now.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).replace(/:/g, '-');
  
    const downloadFileName = `${filename}_${datePart}_${timePart}.csv`;
  
    const link = document.createElement('a');
    link.setAttribute('href', csvContent);
    link.setAttribute('download', downloadFileName);
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
  

  disabledDate = (current: Date): boolean => {
    return current && current > new Date();
  };

  ApplyFilter() {
    if (this.userForm.get('searchText')?.value != null) {
      const searchText = this.userForm.get('searchText')?.value?.toLowerCase() ?? '';
      let lovValue = this.userForm.get('typeOfUser')?.value;
      switch (lovValue) {
        case 'active':
          this.usersList = this.cloneUsersList.filter((item: any) => [item.empId, item.userName, item.emailId, item.mobileNo, item.deptName, item.isBlocked == 0 ? 'no' : 'yes', item.isLocked == 0 ? 'no' : 'yes', item.isDisabled == 0 ? 'no' : 'yes'].some(val => String(val).toLowerCase().includes(searchText)));
          break;
        case 'all':
          this.usersList = this.cloneUsersList.filter((item: any) => [item.empId, item.userName, item.emailId, item.mobileNo, item.deptName, item.isBlocked == 0 ? 'no' : 'yes', item.isLocked == 0 ? 'no' : 'yes', item.isDisabled == 0 ? 'no' : 'yes'].some(val => String(val).toLowerCase().includes(searchText)));
          break;
        case 'pending':
          this.usersList = this.cloneUsersList.filter((item: any) => [item.empId, item.userName, item.lastAction, item.makerEmpId, item.makerUserName, item.makerAction, item.makerUserName, item.makerUserRole, item.makerDateTime ? dayjs(new Date(item.makerDateTime)).format('DD-MM-YYYY hh:mm A') : '', item.pendingSince == -1 ? 'Today' : item.pendingSince == 1 ? item.pendingSince + ' Day' : item.pendingSince + ' Days'].some(val => String(val).toLowerCase().includes(searchText)));
          break;
        case 'audit':
          this.usersList = this.cloneUsersList.filter((item: any) => [item.empId, item.userName, item.emailId, item.mobileNo, item.departmentName, item.isBlocked == 0 ? 'no' : 'yes', item.isLocked == 0 ? 'no' : 'yes', item.isDisabled == 0 ? 'no' : 'yes', item.lastAction, item.makerUserRole, item.makerUserName, item.makerDateTime ? dayjs(new Date(item.makerDateTime)).format('DD-MM-YYYY hh:mm A') : ''].some(val => String(val).toLowerCase().includes(searchText)));
          break;
      }
    }
  }

  CreateUser() {
    if(this.createUserForm.invalid){
      Object.values(this.createUserForm.controls).forEach(control => {
        if(!this.isEditModeOpenForCreateUser || this.isEditModeOpenForCreateUser){
          if (control.invalid) {
            // if (this.userloginData.isMobileNoMandatory === 'Y') {
            //   this.createUserForm.get('checkMobNo')?.disable();
            // } else {
            //   this.createUserForm.get('checkMobNo')?.enable();
            // }  
            control.markAsDirty();
            control.updateValueAndValidity();
            
          }
        } else{
           const controlName = Object.keys(this.createUserForm.controls).find(
           key => this.createUserForm.get(key) === control
           );

            if (controlName === 'checkerAction' || controlName === 'checkerRemarks') {
            control.markAsDirty();
            control.updateValueAndValidity();
            }
        }
        
      });
      return ;
    }else{
    // if Create User
    if (!this.isEditModeOpenForCreateUser) {

      const payload = {
        mobileNo: this.createUserForm.get('mobileNo')?.value ? this.createUserForm.get('mobileNo')?.value : '',
        emailId: this.createUserForm.get('emailId')?.value,
        checkMobNo: this.createUserForm.get('checkMobNo')?.value,
        checkEmail: this.createUserForm.get('checkEmail')?.value,
        password: Md5.init(this.createUserForm.get('password')?.value),
        empId: this.createUserForm.get('empId')?.value,
        userName: this.createUserForm.get('userName')?.value,
        parentId: 0,
        type: 'all',
        deptName: this.createUserForm.get('deptName')?.value,
        actionFlag: "add",
        selectedLocations: [],
        selectedDepartments: [],
        browserToken: ''
      }
      this.CreateUserApiCall(payload);

    }
    //Edit Mode
    else {
       if (this.userloginData.isMobileNoMandatory === 'Y') {
              this.createUserForm.get('checkMobNo')?.disable();
            } else {
              this.createUserForm.get('checkMobNo')?.enable();
              this.createUserForm.get('mobileNo')?.disable();
            } 
            if (this.userloginData.isEmailMandatory === 'Y') {
              this.createUserForm.get('checkEmail')?.disable();
            } else {
              this.createUserForm.get('checkEmail')?.enable();
              this.createUserForm.get('emailId')?.disable();
            }  

      const formValue = this.createUserForm.getRawValue();
      const original = this.originalEditUserData;

  if (!original) {
    this.nzNotificationService.error('Error', 'Original user data is missing.');
    return;
  }

  const formRoles = formValue.selectedRoles || [];
  const originalRoles = original.selectedRoles || [];

  const areRolesSame =
  formRoles.length === originalRoles.length &&
  formRoles.every((role:any) => originalRoles.includes(role)) &&
  originalRoles.every((role:any) => formRoles.includes(role));

  const normalizedOriginal = {
    ...original,
    deptName: original.deptName ?? '',
    selectedRoles: original.selectedRoles ?? []
  };

  const normalizedFormValue = {
    ...formValue,
    deptName: formValue.deptName ?? '',
    selectedRoles: formValue.selectedRoles ?? []
  };

  const isTwoFactorUnchanged = this.areTwoFactorListsEqual(
  this.userMfaTwoFactorList ?? [],
  this.originalUserMfaTwoFactorList ?? []
  );

  const isUnchanged =
    (normalizedFormValue.mobileNo || '') === (normalizedOriginal.mobileNo || '') &&
    normalizedFormValue.emailId === normalizedOriginal.emailId &&
    normalizedFormValue.empId === normalizedOriginal.empId &&
    normalizedFormValue.userName === normalizedOriginal.userName &&
    normalizedFormValue.deptName === normalizedOriginal.deptName &&
    (normalizedFormValue.isBlocked ? 1 : 0) === normalizedOriginal.isBlocked &&
    (normalizedFormValue.isDisabled ? 1 : 0) === normalizedOriginal.isDisabled &&
    (normalizedFormValue.isLocked ? 1 : 0) === normalizedOriginal.isLocked &&
    (normalizedFormValue.isSuperAdmin ? 1 : 0) === normalizedOriginal.isSuperAdmin &&
    normalizedFormValue.checkerAction === normalizedOriginal.checkerAction &&
    normalizedFormValue.checkerRemarks === normalizedOriginal.checkerRemarks &&
    (normalizedFormValue.password || undefined) === (normalizedOriginal.password) &&
    areRolesSame &&
    isTwoFactorUnchanged;

  if (isUnchanged) {
    this.nzNotificationService.remove();
    this.nzNotificationService.info('Information', 'No changes detected. Please modify the form before updating.');
    return;
  }

      const payload: any = {
        mobileNo: this.createUserForm.get('mobileNo')?.value ? this.createUserForm.get('mobileNo')?.value : '',
        emailId: this.createUserForm.get('emailId')?.value,
        empId: this.createUserForm.get('empId')?.value,
        userName: this.createUserForm.get('userName')?.value,
        parentId: this.currentEditUserId,
        deptName: this.createUserForm.get('deptName')?.value,
        userId: this.currentEditUserId,
        isBlocked: this.createUserForm.get('isBlocked')?.value == true ? 1 : 0,
        isDisabled: this.createUserForm.get('isDisabled')?.value == true ? 1 : 0,
        isLocked: this.createUserForm.get('isLocked')?.value == true ? 1 : 0,
        isSuperAdmin: this.createUserForm.get('isSuperAdmin')?.value == true ? 1 : 0,
        selectedRoles: this.createUserForm.get('selectedRoles')?.value
      }
      const passwordVal = this.createUserForm.get('password')?.value;
      if (passwordVal && passwordVal.trim() !== '') {
        payload["password"] = Md5.init(passwordVal);
      }
      payload['userMfaTwoFactorList'] = this.userMfaTwoFactorList && this.userMfaTwoFactorList.map(app => ({
        appName: app.appName,
        isTwoFactorEnabled: app.isTwoFactorEnabled,
        isSms: app.isSms,
        isEmail: app.isEmail,
      }));
      // if(this.createUserForm.get('password')?.value!='')
      // {
      //   payload["password"]=this.createUserForm.get('password')?.value;
      // }
      if(this.isEditModeOpenCheckerForm==true)
      {
          this.showConfirmationModalForPendingChecker();
          return;
      }
      if (payload.isDisabled == 1) {
        this.showConfirmForDisabledUser(payload);
        return;
      }
      this.CreateUserApiCall(payload);


    }
    }
    // console.log(this.createUserForm.value);
  }

  areTwoFactorListsEqual(list1: any[], list2: any[]): boolean {
  if (list1.length !== list2.length) return false;

  return list1.every((item1, index) => {
    const item2 = list2[index];
    return (
      item1.isTwoFactorEnabled === item2.isTwoFactorEnabled &&
      item1.isSms === item2.isSms &&
      item1.isEmail === item2.isEmail &&
      item1.isOverride === item2.isOverride &&
      JSON.stringify(item1.highLightList) === JSON.stringify(item2.highLightList)
    );
  });
}

  

  // OpenCreateUserModal() {
  //   this.isEditModeOpenForCreateUser = false;
  //   this.createUserForm.reset();
  //   this.createUserForm.get('empId')?.enable();
  //   this.createUserForm.get('mobileNo')?.disable();
  //   this.createUserForm.get('checkEmail')?.setValue(true);
  //   this.setPasswordValidation(true);
  //   // this.setMobileValidation();
  //   this.departmentData = [];
  //   this.isShowCreateUserModal = true;
  //   let payload = {
  //     type: "active"
  //   }
  //  this.getDeptSubscription=this.userService.GetDeptMasterList(payload).subscribe((res: any) => {
  //     if (res.data.data.deptList.length > 0) {
  //       this.departmentData = res.data.data.deptList;
  //     }
  //   })
  // }

  ShowBulkTable() {
    this.isShowBulkTable = true;
    const payload = {
      moduleName: "uploadToCreate",
      browserToken: ''
    }
   this.uploadFileSubscription=this.userService.GetAllUploadedFile(payload).subscribe((res: any) => {
      if (res.data?.data?.tfrsFileTrackerList.length > 0) {
        this.bulkUserData = res.data.data.tfrsFileTrackerList;
      }
    })
  }

  HideBulkTable() {
    this.isShowBulkTable = false;
    this.bulkUserData = [];
    this.userForm.get('typeOfUser')?.setValue('active');
  }

  BlockUnBlockEnabledOrNot(event: any) {
    this.blockUnBlockButtonEnabled = event;
    if(this.userForm.get('typeOfUser')?.value=='pending')
    {
        if(this.blockUnBlockButtonEnabled==true)
        {
          this.userForm.get('checkerRemarks')?.enable();
        }
        else{
          this.userForm.get('checkerRemarks')?.disable();
        }
    }
  }

  BlockMultipleUsers() {
    const selectedArrForBlock = [...this.setOfCheckedId]
    const payload = {
      userIdList: selectedArrForBlock,
    }
   this.blockUserSubscription=this.userService.BlockUsers(payload).subscribe((res: any) => {
      if (res.data?.responseStatus.status == "success") {
        this.nzNotificationService.remove();
        this.nzNotificationService.success("Success", res.data.responseStatus.message);
        this.userForm.get('typeOfUser')?.setValue('all');
        this.userTableComponent.resetSelection();
      }
      else {
        this.nzNotificationService.remove();
        this.nzNotificationService.info("Information", res.data.responseStatus.message);
      }
      this.userTableComponent.resetSelection();
    })
  }

  UnBlockMultipleUsers() {
    const selectedArrForUnBlock = [...this.setOfCheckedId]
    const payload = {
      userId: selectedArrForUnBlock,
    }
   this.unBlockUserSubscription=this.userService.UnBlockUsers(payload).subscribe((res: any) => {
      if (res.data?.responseStatus.status == "success") {
        this.nzNotificationService.remove();
        this.nzNotificationService.success("Success", res.data.responseStatus.message);
        this.userForm.get('typeOfUser')?.setValue('all');
        this.userTableComponent.resetSelection();
      }
      else {
        this.nzNotificationService.remove();
        this.nzNotificationService.info("Information", res.data.responseStatus.message);
      }
      this.userTableComponent.resetSelection();
    })
    
  }

  UnLockMultipleUsers() {
    const selectedArrForLock = [...this.setOfCheckedId]
    const payload = {
      userId: selectedArrForLock,
    }
  this.unLockUserSubscription=this.userService.UnLockUsers(payload).subscribe((res: any) => {
      if (res.data?.responseStatus.status == "success") {
        this.nzNotificationService.remove();
        this.nzNotificationService.success("Success", res.data.responseStatus.message);
        this.userForm.get('typeOfUser')?.setValue('all');
        this.userTableComponent.resetSelection();
      }
      else {
        this.nzNotificationService.remove();
        this.nzNotificationService.info("Information", res.data.responseStatus.message);
      }
      this.blockUnBlockButtonEnabled = false;
      this.userTableComponent.resetSelection();
    })
  }

  GetActiveUsers(event: any) {
    this.userForm.get('typeOfUser')?.setValue(event);
  }

  GetPendingCheckerApproval() {
    this.userForm.get('typeOfUser')?.setValue('pending');
  }

  DownloadUserMasterExcelTemplate() {
    const payload = {
      actionFlag: 'downloadTemplate',
      browserToken: ''
    }
   this.downloadExcelSubscription=this.userService.DownloadExcelToCreateUsers(payload).subscribe((res: any) => {
      if (res.data?.data) {
        const base64 = res.data.data.fileData // truncated
        const byteCharacters = atob(base64);
        const byteNumbers = new Array(byteCharacters.length).fill(0).map((_, i) => byteCharacters.charCodeAt(i));
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const link = document.createElement('a');
        link.href = window.URL.createObjectURL(blob);
        link.download = res.data.data.fileName + res.data.data.fileExtn;
        link.click();

      }
    })
  }

  onFileSelected(event: Event,fileInput: HTMLInputElement): void {
    const inputElement = event.target as HTMLInputElement;
    if (inputElement.files && inputElement.files.length > 0) {
      const file = inputElement.files[0];
      this.uploadFileName = file.name;
      const formData = new FormData();
      const payload ={
        data :{
          fileName:this.uploadFileName,
          actionFlag:'uploadToCreate',
          fileExtension:'.xlsx'

        }
        
      }
      // formData.append('fileExtension', '.xlsx');
      // formData.append('actionFlag', 'uploadToCreate');
      // formData.append('fileName', this.uploadFileName);
      // formData.append('fileData', file);
      // console.log(formData);
     this.createUserExcelSubscription=this.userService.CreateUserByExcel(payload,[file]).subscribe((res: any) => {
        if (res.data?.responseStatus.status == "success") {
          this.nzNotificationService.remove();
          this.nzNotificationService.success('Success', res.data?.responseStatus.message);
          this.ShowBulkTable()
        }
        else {
          this.nzNotificationService.remove();
          this.nzNotificationService.info('Information', res.data?.responseStatus.message);
        }
      })
      fileInput.value = '';

    }
  }

  isRemarkDisabled(): boolean {
    const noneSelected = !this.usersList.some(single => single.isSelected);
    return noneSelected;
  }
  // OpenEditModal(userData: any) {
  //   this.OpenCreateUserModal();
  //   this.setPasswordValidation(false);
  //   let payload = {
  //     userId: userData.userId,
  //     userStatus: userData.userStatus,
  //     browserToken: ''
  //   }
  //   this.isEditModeOpenForCreateUser = true;
  // this.getUserDetailsSubscription=this.userService.GetUserDetails(payload).subscribe((res: any) => {
  //     if (res.data?.data?.rolesList.length > 0) {
  //       this.roleList = res.data.data.rolesList;
  //       let selectedRoles = this.roleList.filter((single) => single.hasRole == 1).map((single) => single.roleId);
  //       this.createUserForm.get('selectedRoles')?.setValue(selectedRoles);
  //     }
  //     if (res.data?.data.userDetails) {
  //       this.currentUserEditData=res.data?.data.userDetails;
  //       this.createUserForm.patchValue(res.data?.data?.userDetails);
  //       this.createUserForm.get('empId')?.disable();
  //       this.createUserForm.get('checkEmail')?.disable();
  //       this.createUserForm.get('isBlocked')?.setValue(res.data?.data?.userDetails.isBlocked == 1 ? true : false);
  //       this.createUserForm.get('isDisabled')?.setValue(res.data?.data?.userDetails.isDisabled == 1 ? true : false);
  //       this.createUserForm.get('isLocked')?.setValue(res.data?.data?.userDetails.isLocked == 1 ? true : false);
  //       this.createUserForm.get('isSuperAdmin')?.setValue(res.data?.data?.userDetails.isSuperAdmin == 1 ? true : false);
  //       this.currentEditUserId = res.data?.data.userDetails.userId;
  //       if(this.createUserForm.get('mobileNo')?.value!='' && this.createUserForm.get('mobileNo')?.value!=null)
  //       {
  //           this.createUserForm.get('mobileNo')?.enable();
  //             this.createUserForm.get('checkMobNo')?.setValue(true, { emitEvent: false });
  //           this.createUserForm.get('checkMobNo')?.enable();
  //       }else{
  //           this.createUserForm.get('mobileNo')?.disable();
  //           this.createUserForm.get('checkMobNo')?.enable();

  //       }
  //       if(userData.userStatus=="pending")
  //       {
  //         //Disable all field when checker try to get details
  //         this.isEditModeOpenCheckerForm=true;
  //         Object.keys(this.createUserForm.controls).forEach(controlName => {
  //         if (controlName !== 'checkerAction' && controlName !== 'checkerRemarks') {
  //           this.createUserForm.get(controlName)?.disable({ emitEvent: false });
  //         }
  //       });
  //         this.setCheckerActionAndRemarksValidation();
  //         this.isEditModeOpenForCreateUser = true;
  //       }
  //     }
  //   })
  // }
  OpenEditModal(userData?: any) {
    if (userData) {
      this.isEditModeOpenForCreateUser = true; 
     if (this.userloginData.isMobileNoMandatory === "Y") {
            this.createUserForm.get('checkMobNo')?.setValue(true, { emitEvent: false });
          this.createUserForm.get('checkMobNo')?.disable();
          this.createUserForm.get('mobileNo')?.enable();
        } else {
          this.createUserForm.get('checkMobNo')?.setValue(false);
          this.createUserForm.get('checkMobNo')?.enable();
          this.createUserForm.get('mobileNo')?.disable();
        }
        if (this.userloginData.isEmailMandatory === "Y") {
            this.createUserForm.get('checkEmail')?.setValue(true, { emitEvent: false });
          this.createUserForm.get('checkEmail')?.disable();
          this.createUserForm.get('emailId')?.enable();
        } else {
          this.createUserForm.get('checkEmail')?.setValue(false);
          this.createUserForm.get('checkEmail')?.enable();
          this.createUserForm.get('emailId')?.disable();
        }
      this.createUserForm.updateValueAndValidity();

      this.setPasswordValidation(false);
      
      const payload = {
        userId: userData.userId,
        userStatus: userData.userStatus,
        browserToken: ''
      };
  
      this.getUserDetailsSubscription = this.userService.GetUserDetails(payload).subscribe((res: any) => {
        if (res.data.responseStatus.status === 'success') {
          this.userMfaTwoFactorList = res.data.data.userMfaTwoFactorList && res.data.data.userMfaTwoFactorList.map((app: any) => {
        return {
          ...app,
          isTwoFactorEnabled: app.isTwoFactorEnabled,
          isSms: app.isSms,
          isEmail: app.isEmail,
          // isTwoFactorEnabled: app.isTwoFactorEnabled ===  2 ? true : app.isTwoFactorEnabled ===  1 ? true : false,
          // isSms: app.isSms ===  2 ? true : app.isSms ===  1 ? true : false,
          // isEmail: app.isEmail ===  2 ? true : app.isEmail ===  1 ? true : false,
          isOverride: app.isOverride ===  0 ? false : true,
          highLightList: app.highLightList || {},
          disableSmsEmail: app.isSms === 0 && app.isEmail === 0
        };
      });
      this.originalUserMfaTwoFactorList = JSON.parse(JSON.stringify(this.userMfaTwoFactorList ?? []));
      // this.highlightFields = res.data.data.userMfaTwoFactorList.highLightList



          const payload = {
            type: "active"
          };
          this.getDeptSubscription = this.userService.GetDeptMasterList(payload).subscribe((res: any) => {
            if (res.data?.data?.deptList?.length > 0) {
              this.departmentData = res.data.data.deptList;
            }
          });
          if (res.data?.data?.rolesList?.length > 0) {
            this.roleList = res.data.data.rolesList;
            this.selectedRolesForUser = this.roleList
            .filter(role => role.hasRole === 1)
            .map(role => role.roleId);
            const selectedRoles = this.roleList
              .filter(role => role.hasRole === 1)
              .map(role => role.roleId);
            this.createUserForm.get('selectedRoles')?.setValue(selectedRoles);
          }

          
  
          if (res.data?.data.userDetails) {
            this.currentUserEditData = res.data.data.userDetails;
            const { ...formDataWithoutPassword } = this.currentUserEditData;
            // this.createUserForm.patchValue({
            //   userName:this.currentUserEditData.userName,
            //   empId: this.currentUserEditData.empId,
            //   emailId: this.currentUserEditData.emailId,
            //   mobileNo:this.currentUserEditData.mobileNo,
            //   deptName:this.currentUserEditData.deptName,
            //   isBlocked:this.currentUserEditData.isBlocked,
            //   isSuperAdmin:this.currentUserEditData.isSuperAdmin,
            //   isDisabled:this.currentUserEditData.isDisabled,
            //   selectedRoles:this.currentUserEditData.selectedRoles,
            //   makerAction:this.currentUserEditData.makerAction,
            //   makerDetails:this.currentUserEditData.makerDetails,
            //   makerDateTime:this.currentUserEditData.makerDateTime,
            //   checkerAction: '',
            //   checkerRemarks: ''
            // });

            this.createUserForm.reset();
            this.createUserForm.patchValue(formDataWithoutPassword);
            if (this.userloginData.isEmailMandatory === "Y") {
              this.createUserForm.get('checkEmail')?.setValue(true);
              this.createUserForm.get('checkEmail')?.disable();
            } else {
              this.createUserForm.get('checkEmail')?.setValue(false);
              this.createUserForm.get('checkEmail')?.enable();
              this.createUserForm.get('emailId')?.disable();
            }
            
           if (this.userloginData.isMobileNoMandatory === "Y") {
            this.createUserForm.get('checkMobNo')?.setValue(true, { emitEvent: false });
            this.createUserForm.get('checkMobNo')?.disable();
            this.createUserForm.get('mobileNo')?.enable();
          } else {
            this.createUserForm.get('checkMobNo')?.setValue(false, { emitEvent: false });
            this.createUserForm.get('checkMobNo')?.enable();
            this.createUserForm.get('mobileNo')?.disable();
          }
            this.createUserForm.updateValueAndValidity();

            this.originalEditUserData = {
              mobileNo: userData.mobileNo || '',
              emailId: userData.emailId,
              empId: userData.empId,
              userName: userData.userName,
              deptName: userData.deptName,
              isBlocked: userData.isBlocked == 1 ? 1 : 0,
              isDisabled: userData.isDisabled == 1 ? 1 : 0,
              isLocked: userData.isLocked == 1 ? 1 : 0,
              isSuperAdmin: userData.isSuperAdmin == 1 ? 1 : 0,
              checkerAction: null,
              checkerRemarks: null,
              selectedRoles: this.selectedRolesForUser
            };
            if (res.data?.data?.rolesList?.length > 0) {
              this.roleList = res.data.data.rolesList;
              const selectedRoles = this.roleList
                .filter(role => role.hasRole === 1)
                .map(role => role.roleId);
              this.createUserForm.get('selectedRoles')?.setValue(selectedRoles);
            }
            this.createUserForm.get('empId')?.disable();
            if (this.userloginData.isEmailMandatory === "Y") {
              this.createUserForm.get('checkEmail')?.setValue(true);
              this.createUserForm.get('checkEmail')?.disable();
            } else {
              this.createUserForm.get('checkEmail')?.setValue(false);
              this.createUserForm.get('checkEmail')?.enable();
              this.createUserForm.get('emailId')?.disable();
            }
            if (this.userloginData.isMobileNoMandatory === "Y") {
                this.createUserForm.get('checkMobNo')?.setValue(true, { emitEvent: false });
              this.createUserForm.get('checkMobNo')?.disable();
              this.createUserForm.get('mobileNo')?.enable();
            } else {
              this.createUserForm.get('checkMobNo')?.setValue(false);
              this.createUserForm.get('checkMobNo')?.enable();
              this.createUserForm.get('mobileNo')?.disable();
            }
            this.createUserForm.updateValueAndValidity();

            this.createUserForm.get('isBlocked')?.setValue(this.currentUserEditData.isBlocked == 1);
            this.createUserForm.get('isDisabled')?.setValue(this.currentUserEditData.isDisabled == 1);
            this.createUserForm.get('isLocked')?.setValue(this.currentUserEditData.isLocked == 1);
            this.createUserForm.get('isSuperAdmin')?.setValue(this.currentUserEditData.isSuperAdmin == 1);
            this.currentEditUserId = this.currentUserEditData.userId;

  
            if (userData.userStatus === "pending") {
              this.isEditModeOpenCheckerForm = true;
              Object.keys(this.createUserForm.controls).forEach(controlName => {
                if (controlName !== 'checkerAction' && controlName !== 'checkerRemarks') {
                  this.createUserForm.get(controlName)?.disable({ emitEvent: false });
                }
              });
                if (this.isEditModeOpenCheckerForm) {
                    const tracker = res.data.data.userActionTrackerList || {};
                    this.highlightFields = {}; 
                    for (const [key, isTrue] of Object.entries(tracker)) {
                      if (isTrue && this.trackerToFormControlMap[key]) {
                        this.trackerToFormControlMap[key].forEach(controlName => {
                          this.highlightFields[controlName] = true;
                        });
                      }
                    }
                  } else {
                    this.highlightFields = {}; 
                  }

              
            }else {
              this.isEditModeOpenCheckerForm = false;
            }

          }
          this.createUserForm.updateValueAndValidity();
          this.setCheckerActionAndRemarksValidation();         
          this.isShowCreateUserModal = true; 
        }
      });
    } else {
      // Else, it's create mode
      this.isEditModeOpenForCreateUser = false;
      this.createUserForm.reset();
      this.createUserForm.get('empId')?.enable();
      // this.createUserForm.get('mobileNo')?.disable();
      this.createUserForm.get('checkEmail')?.setValue(true);
      if (this.userloginData.isEmailMandatory === 'Y') {
        this.createUserForm.get('checkEmail')?.setValue(true);
        this.createUserForm.get('checkEmail')?.disable();
      } else {
        this.createUserForm.get('checkEmail')?.setValue(false);
        this.createUserForm.get('checkEmail')?.enable();
        this.createUserForm.get('emailId')?.disable();
      }
      
     if (this.userloginData.isMobileNoMandatory === "Y") {
            this.createUserForm.get('checkMobNo')?.setValue(true, { emitEvent: false });
          this.createUserForm.get('checkMobNo')?.disable();
          this.createUserForm.get('mobileNo')?.enable();
        } else {
          this.createUserForm.get('checkMobNo')?.setValue(false);
          this.createUserForm.get('checkMobNo')?.enable();
          this.createUserForm.get('mobileNo')?.disable();
        }
      this.setPasswordValidation(true);
      this.departmentData = [];
      this.isShowCreateUserModal = true;
  
      const payload = {
        type: "active"
      };
      this.getDeptSubscription = this.userService.GetDeptMasterList(payload).subscribe((res: any) => {
        if (res.data?.data?.deptList?.length > 0) {
          this.departmentData = res.data.data.deptList;
        }
      });
    }
    
  }

  onTwoFactorChange(app: any, checked: boolean): void {
  app.isTwoFactorEnabled = checked ? (app.isTwoFactorEnabled === 2 ? 2 : 1) : 0;

  if(app.isTwoFactorEnabled===0) {
    app.isSms = 0;
    app.isEmail = 0;
  }

  if (app.isTwoFactorEnabled) {
    app.disableSmsEmail = false;
  }
  }

  onSmsEmailChange(data: any, type: 'sms' | 'email', checked: boolean): void {
  if (type === 'sms') {
    data.isSms = checked ? (data.isSms === 2 ? 2 : 1) : 0;
  } else if (type === 'email') {
    data.isEmail = checked ? (data.isEmail === 2 ? 2 : 1) : 0;
  }

  if ((data.isSms === 0 || !data.isSms) && (data.isEmail === 0 || !data.isEmail)) {
    data.isTwoFactorEnabled = 0;

    data.disableSmsEmail = true;
  } else {
    data.disableSmsEmail = false;
    if (data.isTwoFactorEnabled === 0) {
      data.isTwoFactorEnabled = 1;
    }
  }
}

  setMobileValidation() {
    const mobileControl = this.createUserForm.get('mobileNo');
    if (mobileControl) {
      mobileControl?.setValidators([
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(10),
        Validators.pattern(/^[0-9]*$/)
      ]);
      mobileControl?.updateValueAndValidity();
    }
  }
  setEmailValidation(){
    const emailControl = this.createUserForm.get('emailId');
    if (emailControl) {
      emailControl?.setValidators([
        Validators.required,
        this.multipleEmailValidator
      ]);
      emailControl?.updateValueAndValidity();
    }

  }

  setPasswordValidation(createUserFlag: boolean) {
    const passwordControl = this.createUserForm.get('password');
    if (createUserFlag) {
      passwordControl?.setValidators([
        Validators.required,
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/)
      ]);
    } else {
      passwordControl?.clearValidators();
      passwordControl?.setValidators([
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/)
      ]);
    }
    passwordControl?.updateValueAndValidity();
  }

  setCheckerActionAndRemarksValidation()
  {
    // const checkerControl = this.createUserForm.get('checkerAction');
    // if (checkerControl) {
    //   checkerControl?.setValidators([
    //     Validators.required,
    //     this.requiredAndNotMinusOneValidator.bind(this)
    //   ]);
    // } 
    // checkerControl?.updateValueAndValidity();
    // const remarkControl = this.createUserForm.get('checkerRemarks');
    // if (remarkControl) {
    //   remarkControl?.setValidators([
    //     Validators.required,
    //     Validators.minLength(5)
    //   ]);
    // } 
    // remarkControl?.updateValueAndValidity();

    const checkerControl = this.createUserForm.get('checkerAction');
  const remarkControl = this.createUserForm.get('checkerRemarks');

  if (this.isEditModeOpenCheckerForm) {
    checkerControl?.setValidators([
      Validators.required,
      this.requiredAndNotMinusOneValidator.bind(this)
    ]);
    remarkControl?.setValidators([
      Validators.required,
      Validators.minLength(5)
    ]);
  } else {
    checkerControl?.clearValidators();
    checkerControl?.setValue(null); 
    remarkControl?.clearValidators();
    remarkControl?.setValue(null); 
  }

  checkerControl?.updateValueAndValidity();
  remarkControl?.updateValueAndValidity();
  }

  requiredAndNotMinusOneValidator(control: AbstractControl) {
  const value = control.value;
  if (value === null || value === undefined || value === '' || value === -1 || value==="-1") {
    return { requiredAndNotMinusOne: true };
  }
  return null;
}

  preventNumbers(event: KeyboardEvent): void {
    const charCode = event.key.charCodeAt(0);
    if (charCode >= 48 && charCode <= 57) {
      event.preventDefault(); // Block 0-9
    }
  }

  convertToUppercase(controlName: string): void {
    const control = this.createUserForm.get(controlName);
    const upper = control?.value?.toUpperCase() || '';
    control?.setValue(upper, { emitEvent: false });
  }

  showConfirmForDisabledUser(userData: any): void {
    this.modal.confirm({
      nzTitle: 'Once user Disabled cannot be Enabled, Are you sure you want to disable this user?',
      nzContent: '',
      nzOkText: 'Yes',
      nzCancelText: 'No',
      nzOnOk: () => {
        this.CreateUserApiCall(userData);
      },
      nzOnCancel: () => {
        // console.log('Cancelled');
      }
    });
  }

    showConfirmationModalForPendingChecker(): void {
    this.modal.confirm({
      nzTitle: `Are you sure you want to ${this.createUserForm.get('checkerAction')?.value.toLowerCase()=='approved'?'approve':'reject'} the user?`,
      nzContent: '',
      nzOkText: 'Yes',
      nzCancelText: 'No',
      nzOnOk: () => {
        this.PendingCheckerApproveReject();
      },
      nzOnCancel: () => {
        // console.log('Cancelled');
      }
    });
  }

  CreateUserApiCall(payload: any) {
  this.createUserSubscription=this.userService.CreateUser(payload).subscribe((res: any) => {
      if (res.data?.responseStatus.status == "success") {
        this.userTableComponent.resetSelection();
        this.nzNotificationService.remove();
        this.nzNotificationService.success("Success", res.data.responseStatus.message);
        this.isEditModeOpenForCreateUser = false;
        this.currentEditUserId = 0;
        this.userForm.get('typeOfUser')?.setValue('active');
        this.isShowCreateUserModal = false;
        

      } else {
        this.nzNotificationService.remove();
        this.nzNotificationService.info("Information", res.data.responseStatus.message);
        this.userTableComponent.resetSelection();
      }
    })
  }

  // ShowModalOrNotWhenClose() {
  //   if (this.checkIfAnyControlHasValue(this.createUserForm)) {
  //       this.showConfirmationWhenCloseForm();
  //   } else {
  //      this.ClearAllEditMode();
  //   }
  // }
  ShowModalOrNotWhenClose() {
  const hasChanges = this.isEditModeOpenForCreateUser
    ? this.isEditFormChanged()
    : this.checkIfAnyControlHasValue(this.createUserForm);

  if (hasChanges) {
    this.showConfirmationWhenCloseForm();
  } else {
    this.ClearAllEditMode();
  }
}


  isEditFormChanged(): boolean {
  if (!this.originalEditUserData) return false;

  const formValue = this.createUserForm.getRawValue();
  const original = this.originalEditUserData;

  const formRoles = formValue.selectedRoles || [];
  const originalRoles = original.selectedRoles || [];

  const areRolesSame =
    formRoles.length === originalRoles.length &&
    formRoles.every((role: any) => originalRoles.includes(role)) &&
    originalRoles.every((role: any) => formRoles.includes(role));

  const normalizedOriginal = {
    ...original,
    deptName: original.deptName ?? '',
    selectedRoles: original.selectedRoles ?? []
  };

  const normalizedFormValue = {
    ...formValue,
    deptName: formValue.deptName ?? '',
    selectedRoles: formValue.selectedRoles ?? []
  };

  const isChanged =
    (normalizedFormValue.mobileNo || '') !== (normalizedOriginal.mobileNo || '') ||
    normalizedFormValue.emailId !== normalizedOriginal.emailId ||
    normalizedFormValue.empId !== normalizedOriginal.empId ||
    normalizedFormValue.userName !== normalizedOriginal.userName ||
    normalizedFormValue.deptName !== normalizedOriginal.deptName ||
    (normalizedFormValue.isBlocked ? 1 : 0) !== normalizedOriginal.isBlocked ||
    (normalizedFormValue.isDisabled ? 1 : 0) !== normalizedOriginal.isDisabled ||
    (normalizedFormValue.isLocked ? 1 : 0) !== normalizedOriginal.isLocked ||
    (normalizedFormValue.isSuperAdmin ? 1 : 0) !== normalizedOriginal.isSuperAdmin ||
    normalizedFormValue.checkerAction !== normalizedOriginal.checkerAction ||
    normalizedFormValue.checkerRemarks !== normalizedOriginal.checkerRemarks ||
    (normalizedFormValue.password || undefined) !== (normalizedOriginal.password) ||
    !areRolesSame;

  return isChanged;
}


 checkIfAnyControlHasValue(form: FormGroup): boolean {
  return Object.values(form.controls).some(control => {
    const value = control.value;

    // Skip booleans (e.g., switches)
    if (typeof value === 'boolean') {
      return false;
    }

    if (Array.isArray(value)) {
      return value.length > 0;
    }

    if (typeof value === 'string') {
      return value.trim() !== '';
    }

    return value !== null && value !== undefined;
  });
}



  showConfirmationWhenCloseForm(): void {
    this.modal.confirm({
      nzTitle: 'All the details will be lost. Are you sure you want to continue?',
      nzContent: '',
      nzOkText: 'Continue',
      nzCancelText: 'Cancel',
      nzOnOk: () => {
        this.ClearAllEditMode();
      },
      nzOnCancel: () => {
      }
    });
  }

  PendingCheckerApproveAllOrRejectAll(checkerAction='')
  {
      let payload={
        checkerRemarks:this.userForm.get('checkerRemarks')?.value,
        checkerAction:checkerAction,
        userId:this.usersList.filter((single)=>single.isSelected==true).map((single)=>single.userId),
        browserToken:''
      }
    this.checkerActionForUserSubscription=this.userService.CheckerActionForUserDetails(payload).subscribe((res:any)=>{
        if (res.data?.responseStatus.status == "success") {
          this.nzNotificationService.remove();
          this.nzNotificationService.success('Success', res.data?.responseStatus.message);
          this.userForm.get('checkerRemarks')?.setValue('');
          this.userTableComponent.isSelectedAllRecords=false;
          this.filterdUsers();
        }
        else {
          this.nzNotificationService.remove();
          this.nzNotificationService.info('Information', res.data?.responseStatus.message);
        }
        this.setOfCheckedId.clear();
      })
  }

  PendingCheckerApproveReject()
  {
      let payload={
        checkerRemarks:this.createUserForm.get('checkerRemarks')?.value,
        checkerAction:this.createUserForm.get('checkerAction')?.value,
        makerUserId:this.currentUserEditData.markerUserId,
        makerAction:this.createUserForm.get('makerAction')?.value,
        makerDateTime:this.createUserForm.get('makerDateTime')?.value,
        makerDetails:this.createUserForm.get('makerDetails')?.value,
        userId:[this.currentUserEditData.userId],
        browserToken:''
      }
    this.checkerActionForUserSubscription=this.userService.CheckerActionForUserDetails(payload).subscribe((res:any)=>{
        if (res.data?.responseStatus.status == "success") {
          this.userTableComponent.resetSelection();
          this.nzNotificationService.remove();
          this.nzNotificationService.success('Success', res.data?.responseStatus.message);
          this.ClearAllEditMode();
          this.filterdUsers();
        }
        else {
          this.userTableComponent.resetSelection();
          this.nzNotificationService.remove();
          this.nzNotificationService.info('Information', res.data?.responseStatus.message);
        }
      })
  }

  ClearAllEditMode()
  {
    this.isShowCreateUserModal=false;
    this.isEditModeOpenCheckerForm=false;
    this.currentUserEditData={};
    this.isEditModeOpenForCreateUser=false;
    this.currentEditUserId=0;
    this.highlightFields = {}
  }

  allowOnlyNumbers(event: KeyboardEvent) {
  const charCode = event.which ? event.which : event.keyCode;
  if (charCode < 48 || charCode > 57) {
    event.preventDefault();
  }
}


getRoleIdByName(name: string): number {
  const role = this.roleList.find(
    role => role.roleName?.trim().toUpperCase() === name.trim().toUpperCase()
  );

  if (!role || role.roleId === undefined || role.roleId === null) {
    throw new Error(`Role with name "${name}" not found`);
  }

  return role.roleId;
}


// setupRoleSelectListener(): void {
//   const selectedRolesControl = this.createUserForm.get('selectedRoles');
//   let previousSelectedValues: any[] = [];

  

//   const uamRole = this.roleList.find(role => role.roleName === 'UAM');
//   const uamRoleId = uamRole?.roleId;
//   // const uamRoleId = this.getRoleIdByName('UAM');


//   selectedRolesControl?.valueChanges.subscribe(selectedValues => {
//     if (!selectedValues) return;

//     const selectedRoleIds = selectedRolesControl.value || [];

//     const selectedRoleNames = this.roleList
//       .filter(role => selectedRoleIds.includes(role.roleId))
//       .map(role => role.roleName);

//     this.isUamSelected = selectedRoleNames.includes('UAM');

//     // all role IDs excluding UAM
//     const allRoleIds = this.roleList
//       .map(role => role.roleId)
//       .filter(id => id !== uamRoleId);

//     const hasSelectAll = selectedValues.includes('ALL');
//     const allSelected = allRoleIds.every(id => selectedValues.includes(id));

//     if (hasSelectAll && !previousSelectedValues.includes('ALL')) {
//       // If previously not ALL, now ALL selected → select all excluding UAM
//       selectedRolesControl.setValue([...allRoleIds, 'ALL'], { emitEvent: false });
//       this.updateSelectAllLabel(true);
//     } else if (!hasSelectAll && previousSelectedValues.includes('ALL')) {
//       // ALL removed manually
//       selectedRolesControl.setValue([], { emitEvent: false });
//       this.updateSelectAllLabel(false);
//     } else if (allSelected && !hasSelectAll) {
//       // All roles selected manually (excluding UAM) → add 'ALL'
//       selectedRolesControl.setValue([...selectedRoleIds.filter((id:any) => id !== uamRoleId), 'ALL'], { emitEvent: false });
//       this.updateSelectAllLabel(true);
//     } else if (!allSelected && hasSelectAll) {
//       // Some deselected manually → remove 'ALL'
//       const filtered = selectedValues.filter((val: any) => val !== 'ALL');
//       selectedRolesControl.setValue(filtered, { emitEvent: false });
//       this.updateSelectAllLabel(false);
//     } else {
//       // Update the label if needed
//       this.updateSelectAllLabel(allSelected);
//     }

//     previousSelectedValues = selectedRolesControl.value || [];
//   });
// }
disabledRoleIds = new Set<number>();
isAllSelected = false;

setupRoleSelectListener(): void {
  const selectedRolesControl = this.createUserForm.get('selectedRoles');
  let previousSelectedValues: any[] = [];

  const uamRole = this.roleList.find(role => role.roleName === 'UAM');
  const uamRoleId = uamRole?.roleId;

  selectedRolesControl?.valueChanges.subscribe(selectedValues => {
    if (!selectedValues) return;

    const currentValues = [...selectedValues];

    // Always filter out 'ALL'
    const filteredSelectedValues = selectedValues.filter((val: any) => val !== 'ALL');
    const selectedRoleIds = filteredSelectedValues;

    const selectedRoleNames = this.roleList
      .filter(role => selectedRoleIds.includes(role.roleId))
      .map(role => role.roleName);

    this.isUamSelected = selectedRoleNames.includes('UAM');

    const allRoleIdsExcludingUAM = this.roleList
      .map(role => role.roleId)
      .filter(id => id !== uamRoleId);

    const hasSelectAll = currentValues.includes('ALL');
    const allSelected = allRoleIdsExcludingUAM.every(id => selectedRoleIds.includes(id));

    /** ----- Select / Unselect All Toggle ----- **/
    if (hasSelectAll) {
      if (this.isAllSelected) {
        // Unselect All
        selectedRolesControl.setValue([], { emitEvent: false });
        this.updateSelectAllLabel(false);
        this.enableAllRoles();
        this.isAllSelected = false;
      } else {
        // Select All (excluding UAM)
        selectedRolesControl.setValue(allRoleIdsExcludingUAM, { emitEvent: false });
        this.deselectUAM(selectedRolesControl);
        this.updateSelectAllLabel(true);
        this.disableUAM();
        this.isAllSelected = true;
      }
    }

    /** ----- Other Role Logic ----- **/
    else {
      if (allSelected) {
        this.updateSelectAllLabel(true);
        this.disableUAM();
        this.isAllSelected = true;
      } else {
        this.updateSelectAllLabel(false);
        this.enableAllRoles();
        this.isAllSelected = false;
      }

      if (this.isUamSelected) {
        this.disableRolesExceptUAM();
      }

      if (!this.isUamSelected && selectedRoleIds.length === 0) {
        this.enableAllRoles();
        this.updateSelectAllLabel(false);
        this.isAllSelected = false;
      }

      if (!this.isUamSelected && selectedRoleIds.length > 0) {
        this.disableUAM();
      }
    }

    previousSelectedValues = currentValues;
  });
}


deselectUAM(selectedRolesControl: AbstractControl | null) {
  if (!selectedRolesControl) return;

  const uamRole = this.roleList.find(role => role.roleName === 'UAM');
  if (!uamRole) return;

  const selected = selectedRolesControl.value || [];
  const filtered = selected.filter((id: any) => id !== uamRole.roleId);

  selectedRolesControl.setValue(filtered, { emitEvent: false });
}


disableUAM() {
  const uamRole = this.roleList.find(role => role.roleName === 'UAM');
  if (uamRole) {
    this.disabledRoleIds = new Set([uamRole.roleId]);
  }
}

disableRolesExceptUAM() {
  this.disabledRoleIds = new Set(
    this.roleList
      .filter(role => role.roleName !== 'UAM')
      .map(role => role.roleId)
  );
}

enableAllRoles() {
  this.disabledRoleIds.clear();
}






updateSelectAllLabel(allSelected: boolean) {
  this.selectAllLabel = allSelected ? 'Unselect All' : 'Select All';
}

  get newPasswordControl(): AbstractControl {
    return this.createUserForm.get('password')!;
  }


isSpecialCharValid(): boolean {
    const value = this.newPasswordControl.value || '';
    return /[#$&@]/.test(value);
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
    return this.newPasswordControl.value?.length >= 8;
  }
  isNewPassValid(): boolean {
    const newPasswordValue = this.createUserForm.get('newPassword')?.value || '';
    const currentPasswordValue = this.createUserForm.get('currentPassword')?.value || '';
    return newPasswordValue !== currentPasswordValue;
  }
  isAllValid(): boolean {
    return (
      this.isMinLengthValid() && this.isUppercaseValid() && this.isLowercaseValid() && this.isNumericValid() &&
      this.isSpecialCharValid() 
    );
  }
  preventAllSpaces(event: KeyboardEvent): void {
  if (event.key === ' ') {
    event.preventDefault();
  }
}


  multipleEmailValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;

    if (!value) {
      return null;
    }

    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    const emails = value.split(',').map((email: string) => email.trim());

    for (let email of emails) {
      if (!emailPattern.test(email)) {
        return { invalidEmails: true };
      }
    }

    return null;
  }

  onCheckedIdsChange(checkedIds: Set<number>) {
    this.setOfCheckedId = checkedIds;
  }

  actionAfterComment(currentAction: any) {
    this.currentAction = currentAction;
    const checkedIdArr = [...this.setOfCheckedId];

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
          this.checkerRemarks = modalComponent.commentFrm.get('custRemark')?.value;

          if (this.checkerRemarks !== '' && modalComponent.commentFrm.valid) {
            const savePayload = {
            userId:checkedIdArr,
            checkerAction:currentAction,
            checkerRemarks:this.checkerRemarks

            };

            this.userService.CheckerActionForUserDetails(savePayload).subscribe((response: any) => {
              if (response.responseStatus.status === 'success') {
                this.userTableComponent.resetSelection();
                this.nzNotificationService.remove();
                this.nzNotificationService.success('Success', response.responseStatus.message);
                 this.store.dispatch(getUserDetailsPendingList())
              }
            });

            return true;
          } else {
            this.nzNotificationService.remove();
            this.nzNotificationService.warning('Alert', 'Please Enter Minimum 5 Characters Remark', { nzDuration: 5000 });
            modalComponent.commentFrm.get('custRemark')?.markAsDirty();
            return false;
          }
        }
      });
    } else {
      this.nzNotificationService.remove();
      this.nzNotificationService.warning("Alert", 'Please Select at least One Request');
    }
  }

}

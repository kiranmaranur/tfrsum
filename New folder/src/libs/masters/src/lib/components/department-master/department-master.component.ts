import { Component, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, Validators } from '@angular/forms';
import { DepartmentListModel, DepartmentListResponseModel } from '../../+state/masters.models';
import { MasterService } from '../../services/master.service';
import { debounceTime, distinctUntilChanged, Subscription } from 'rxjs';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import dayjs from 'dayjs';
import { NzModalRef, NzModalService } from 'ng-zorro-antd/modal';
import { Store } from '@ngrx/store';
import { AuthService, selectUser } from '@auth';
import { DeptAuditTrailComponent } from '../dept-audit-trail/dept-audit-trail.component';

@Component({
  selector: 'lib-department-master',
  standalone: false,

  templateUrl: './department-master.component.html',
  styleUrl: './department-master.component.less'
})
export class DepartmentMasterComponent implements OnInit,OnDestroy {
  pendingApprovalCount: number = 0;
  departmentForm!: FormGroup;
  departmentData: any = [];
  cloneDepartmentData: any = [];
  public departmentColumns = [
    {
      title: 'DEPARTMENT NAME',
      compare: (a: DepartmentListResponseModel, b: DepartmentListResponseModel) =>
       (a.deptName ?? '').localeCompare(b.deptName ?? ''),
      priority: false,
      width: '200px',
      fixed: 'left',
      showIn: ["all", "active", "pending", "audit"]
    },
    {
      title: 'DEPARTMENT DESCRIPTION',
      compare: (a: DepartmentListResponseModel, b: DepartmentListResponseModel) =>
      (a.deptDesc ?? '').localeCompare(b.deptDesc ?? ''),
      priority: false,
      width: '220px',
      showIn: ["all", "active", "pending", "audit"]

    },
    {
      title: 'STATUS',
      compare: (a: DepartmentListResponseModel, b: DepartmentListResponseModel) =>
        (a.isEnable === b.isEnable) ? 0 : a.isEnable ? -1 : 1,
      priority: false,
      width: '100px',
      showIn: ["all", "pending", "audit"]

    },
    {
      title: 'MAKER ACTION',
      compare: (a: DepartmentListResponseModel, b: DepartmentListResponseModel) =>
        (a.makerAction || '').localeCompare(b.makerAction || ''),
      priority: false,
      width: '170px',
      showIn: ["pending", "audit"]

    },
    {
      title: 'MAKER DETAILS',
      compare: (a: DepartmentListResponseModel, b: DepartmentListResponseModel) =>
        (a.makerUserName || '').localeCompare(b.makerUserName || ''),
      priority: false,
      width: '270px',
      showIn: ["pending", "audit"]

    },
    {
      title: 'MAKER DATE & TIME',
      compare: (a: DepartmentListResponseModel, b: DepartmentListResponseModel) => {
        const dateA = a.makerDateTime
          ? new Date(a.makerDateTime).getTime()
          : 0;
        const dateB = b.makerDateTime
          ? new Date(b.makerDateTime).getTime()
          : 0;
        return dateA - dateB;
      },
      priority: false,
      width: '180px',
      showIn: ["pending", "audit"]
    },
    {
      title: 'PENDING SINCE',
      compare: (a: DepartmentListResponseModel, b: DepartmentListResponseModel) =>
        a.pendingSince - b.pendingSince,
      priority: false,
      width: '200px',
      showIn: ["pending"]

    },
    {
      title: 'CHECKER DETAILS',
      compare: (a: DepartmentListResponseModel, b: DepartmentListResponseModel) =>
        a.pendingSince - b.pendingSince,
      priority: false,
      width: '200px',
      showIn: ["audit"]

    },
    {
  title: 'CHECKER DATE & TIME',
  compare: (a: DepartmentListResponseModel, b: DepartmentListResponseModel) => {
    const dateA = a.checkerDateTime ? new Date(a.checkerDateTime).getTime() : 0;
    const dateB = b.checkerDateTime ? new Date(b.checkerDateTime).getTime() : 0;
    return dateA - dateB;
  },
  priority: false,
  width: '180px',
  showIn: ["audit"]
},
    {
  title: 'CHECKER ACTIONS',
  compare: (a: DepartmentListResponseModel, b: DepartmentListResponseModel) =>
    (a.checkerAction ?? -1) - (b.checkerAction ?? -1),  // null-safe numerical comparison
  priority: false,
  width: '200px',
  showIn: ["audit"]
}
  ];
  public deptList: Array<DepartmentListModel> = new Array<DepartmentListModel>();
  public isVisibleAddUpdateForm: boolean = false;
  public isEditModeOpen: boolean = false;
  public departmentAddUpdateForm!: FormGroup;
  public currentEditAbleDepartment: any = {};
  public currentUserName:string="";
  public awatingCheckerApproveRejectForm!:FormGroup;
  public isVisibleCheckerModal:boolean=false;
  public addUpdateSubscription!:Subscription;
  public checkDataSubscription!:Subscription;
  public departmentMasterListSubscription!:Subscription;
  public checkerListSubscription!:Subscription;
  public checherAuditSubscription!:Subscription;
  public getEditDepartMentDataSubscription!:Subscription;
  public auditUpdateSubscription!:Subscription;
  public addUpdateDeptSubscription!:Subscription;

  constructor(private masterService: MasterService, private notificationService: NzNotificationService, private modal: NzModalService, private _store: Store,private authService:AuthService) {

  }
  ngOnDestroy(): void {

    this.addUpdateSubscription?.unsubscribe();
    this.checkDataSubscription?.unsubscribe();
    this.departmentMasterListSubscription?.unsubscribe();
    this.checkerListSubscription?.unsubscribe();
    this.checherAuditSubscription?.unsubscribe();
    this.getEditDepartMentDataSubscription?.unsubscribe();
    this.addUpdateDeptSubscription?.unsubscribe();
  }
  ngOnInit(): void {
    this.departmentForm = new FormGroup({
      filterStatus: new FormControl('all', Validators.required),
      dateRange: new FormControl('', [Validators.required]),
      searchText: new FormControl(''),
    })
    this.departmentAddUpdateForm = new FormGroup({
      departmentName: new FormControl('', [Validators.required]),
      departmentDesc: new FormControl('', [Validators.required, Validators.minLength(5)]),
      isEnable: new FormControl(true)
    })
    this.awatingCheckerApproveRejectForm = new FormGroup({
      departmentName: new FormControl('', [Validators.required]),
      departmentDesc: new FormControl('', [Validators.required, Validators.minLength(5)]),
      isEnable: new FormControl(true),
      makerAction:new FormControl(''),
      makerDetails:new FormControl(''),
      makerDateTime:new FormControl(''),
      checkerAction:new FormControl('-1',[Validators.required,this.requiredAndNotMinusOneValidator.bind(this)]),
      remarks:new FormControl('',[Validators.required, Validators.minLength(5)])
    })
    const today = new Date();
    this.departmentForm.get('dateRange')?.setValue([today, today]);
    // this.departmentForm.get('fromDate')?.setValue(new Date());
    // this.departmentForm.get('toDate')?.setValue(new Date());

    //On DropDown Change
    this.departmentForm.get('filterStatus')?.valueChanges.subscribe((res) => {
      this.SwitchCalls(res);
    });

     this._store.select(selectUser).subscribe((uRole:any) => {
      this.currentUserName = uRole?.userName || '';
      // console.log(this.currentUserName);
    });

    //On FromDate Changes

    // this.departmentForm.get('fromDate')?.valueChanges.subscribe((res) => {
    //   if (!res) {
    //     const today = new Date();
    //     this.departmentForm.get('fromDate')?.setValue(today);
    //     this.departmentForm.get('toDate')?.setValue(today);
    //     return;
    //   }

    //   const fromDate = new Date(res);
    //   const toDateValue = this.departmentForm.get('toDate')?.value;
    //   const today = new Date();

    //   const maxAllowedToDate = new Date(fromDate);
    //   maxAllowedToDate.setDate(fromDate.getDate() + 30);
    //   const maxDate = maxAllowedToDate > today ? today : maxAllowedToDate;

    //   if (!toDateValue) {
    //     this.departmentForm.get('toDate')?.setValue(maxDate);
    //     return;
    //   }

    //   const toDate = new Date(toDateValue);

    //   const diffInMs = toDate.getTime() - fromDate.getTime();
    //   const diffInDays = diffInMs / (1000 * 60 * 60 * 24);

    //   if (toDate <= fromDate || toDate > maxDate || diffInDays > 30) {
    //     this.departmentForm.get('toDate')?.setValue(maxDate);

    //   }
    // });
    // On To Date Changes
    // this.departmentForm.get('fromDate')?.valueChanges.subscribe((res) => {
    //   if (res == null || res == "") {
    //     this.departmentForm.get('toDate')?.setValue(new Date());
    //   }
    // })
    //Get Department Master Data
    this.GetMasterDepartmentOrActiveData();

    // Apply Filter on Change Search Text
    this.departmentForm.get('searchText')?.valueChanges.pipe(debounceTime(200), distinctUntilChanged()).subscribe(() => {
      this.ApplyFilter();
    });
    this.setupSearchResetOnUserTypeChange();
  }
  setupSearchResetOnUserTypeChange(): void {
    this.departmentForm.get('filterStatus')?.valueChanges.subscribe(() => {
      this.departmentForm.get('searchText')?.reset('');
      // this.departmentData = [];
    //   const today = new Date();
    // this.departmentForm.get('fromDate')?.setValue(today);
    // this.departmentForm.get('toDate')?.setValue(today);
    });
  
  }
  GetMasterDepartmentOrActiveData(type: string = 'all') {
    let payload = {
      type: type
    }
   this.departmentMasterListSubscription=this.masterService.GetDeptMasterList(payload).subscribe((res: any) => {
      if (res.data?.data?.deptList.length > 0) {
        this.departmentData = res.data?.data?.deptList;
        this.cloneDepartmentData = res.data?.data?.deptList;
        this.pendingApprovalCount = res.data.data.count;
      }
    })
  }

  disabledDate = (current: Date): boolean => {
    return current && current > new Date();
  };

  // disableToDate = (current: Date): boolean => {
  //   const fromDateValue = this.departmentForm.get('fromDate')?.value;
  //   const today = new Date();
  //   today.setHours(0, 0, 0, 0);
  //   if (!current) return false;
  //   current.setHours(0, 0, 0, 0);
  //   if (!fromDateValue) {
  //     return current > today;
  //   }
  //   const fromDate = new Date(fromDateValue);
  //   fromDate.setHours(0, 0, 0, 0);
  //   const maxAllowedDate = new Date(fromDate);
  //   maxAllowedDate.setDate(fromDate.getDate() + 30);
  //   if (maxAllowedDate > today) {
  //     maxAllowedDate.setTime(today.getTime());
  //   }
  //   return current < fromDate || current > maxAllowedDate;
  // };

  GetCheckerPendingList() {
    let payload = {
      type: 'pending'
    }
  this.checkerListSubscription=this.masterService.GetCheckerPendingList(payload).subscribe((res: any) => {
      if (res.data?.data?.userPendingCheckerList) {
        this.departmentData = res.data?.data?.userPendingCheckerList;
        this.cloneDepartmentData = res.data?.data?.userPendingCheckerList;
        if(this.cloneDepartmentData.length==0)
        {
          this.notificationService.remove();
          this.notificationService.info('Information',res.data.responseStatus.message);
        }
      }
    })
  }

  SwitchCalls(type: string = "") {
    this.departmentData = [];
    this.cloneDepartmentData = [];
    this.pendingApprovalCount = 0;
    switch (type) {
      case 'all':
        this.GetMasterDepartmentOrActiveData('all');
        break;

      case 'active':
        this.GetMasterDepartmentOrActiveData('active');
        break;

      case 'pending':
        this.GetCheckerPendingList();
        break;

      // case 'audit':
      //   this.getAuditTrialData();
      //   break;

      default:
        break;
    }
  }

  getAuditTrialData() {
    if(this.departmentForm.invalid){
      Object.values(this.departmentForm.controls).forEach(control => {
        if (control.invalid) {
          control.markAsDirty();
          control.updateValueAndValidity({ onlySelf: true });
        }
      });
    }else{
      let payload={
      fromDate: this.departmentForm.get('dateRange')?.value[0]
        ? dayjs(this.departmentForm.get('dateRange')?.value[0]).format(
          'DD-MM-YYYY'
        )
        : null,
      toDate: this.departmentForm.get('dateRange')?.value[1]
        ? dayjs(this.departmentForm.get('dateRange')?.value[1]).format(
          'DD-MM-YYYY'
        )
        : null,
      browserToken:''
    }
  this.checherAuditSubscription=this.masterService.GetDeptHistoryAudit(payload).subscribe((res:any)=>{
          if(res.data.responseStatus.status=="success")
          {
              this.cloneDepartmentData=res.data?.data?.userDeptMstHistList;
              this.departmentData=res.data?.data?.userDeptMstHistList;
              this.notificationService.remove();
              this.notificationService.success('Success',res.data.responseStatus.message);  
          }else if(res.data.responseStatus.status=="failed"){
            this.departmentData=[];
            this.notificationService.remove();
            this.notificationService.info('Information',res.data.responseStatus.message)
          }
    })
    }
    
  }
  onGo(data:DepartmentListModel): void {
    event?.preventDefault();
    const payload = {
      searchType: this.departmentForm.get('filterStatus')?.value,
      deptName: data.deptName,
      parentId: data.parentId
    };

    this.masterService.GetDeptHistoryAudit(payload).subscribe((res: any) => {
      if (res.data?.responseStatus.status == "success") {
        const modal: NzModalRef = this.modal.create({
          nzTitle: 'Audit Trail',
          nzWidth: '70vw',
          nzContent: DeptAuditTrailComponent,
          nzFooter: null,
          nzMaskClosable: false
        });
        modal.componentInstance.userDeptMstHistList = res.data?.data?.userDeptMstHistList;
      } else {
        this.notificationService.remove();
        this.notificationService.info("Information", res.data.responseStatus.message);
      }
    });
  }


  RefreshData() {
    this.SwitchCalls(this.departmentForm.get('filterStatus')?.value);
  }

  ApplyFilter() {
    if (this.departmentForm.get('searchText')?.value != null) {
      const searchText = this.departmentForm.get('searchText')?.value?.toLowerCase() ?? '';
      let lovValue = this.departmentForm.get('filterStatus')?.value;
      switch (lovValue) {
        case 'all':
          this.departmentData = this.cloneDepartmentData.filter((item: any) => [item.deptName, item.deptDesc, item.isEnable ? 'enabled' : 'disabled'].some(val => String(val).toLowerCase().includes(searchText)));
          break;
        case 'active':
          this.departmentData = this.cloneDepartmentData.filter((item: any) => [item.deptName, item.deptDesc].some(val => String(val).toLowerCase().includes(searchText)));
          break;
        case 'pending':
          this.departmentData = this.cloneDepartmentData.filter((item: any) => [item.deptName, item.deptDesc, item.isEnable ? 'enabled' : 'disabled', item.makerAction, item.makerUserName, item.makerUserRole, item.makerDateTime?dayjs(new Date(item.makerDateTime)).format('DD-MM-YYYY hh:mm A'):'',  item.pendingSince == -1 ? 'Today': item.pendingSince == 1 ? item.pendingSince+' Day':item.pendingSince+' Days'].some(val => String(val).toLowerCase().includes(searchText)));
          break;
        case 'audit':
          this.departmentData = this.cloneDepartmentData.filter((item: any) => [item.deptName, item.deptDesc, item.isEnable ? 'enabled' : 'disabled', item.makerAction, item.makerUserName, item.makerUserRole, item.makerDateTime?dayjs(new Date(item.makerDateTime)).format('DD-MM-YYYY hh:mm A'):'', item.checkerRemarks,item.checkerDateTime?dayjs(new Date(item.checkerDateTime)).format('DD-MM-YYYY hh:mm A'):'',item.checkerAction==0?'pending':item.checkerAction==1?'approved':'rejected'].some(val => String(val).toLowerCase().includes(searchText)));

      }
    }
  }

  PrepareDataForRoleCsv() {
    if (!this.cloneDepartmentData) {
      this.notificationService.remove();
      this.notificationService.info('Information', "No record found");
      return;
    }
    if(this.cloneDepartmentData.length==0)
    {
      this.notificationService.remove();
      this.notificationService.info('Information', "No record found");
      return;
    }
    let headers: any = [];
    let fileName: string = "";
    const csvRows: string[] = [];
    // Add header row
    let filterStatus = this.departmentForm.get('filterStatus')?.value;
    switch (filterStatus) {
      case 'all':
        fileName = 'Department_Master';
        csvRows.push('Department Master All Records');
        csvRows.push('');
        csvRows.push('');
        headers = ['SR.NO', 'DEPARTMENT NAME', 'DEPARTMENT DESCRIPTION', 'STATUS'];
        csvRows.push(headers.join(','));
        this.cloneDepartmentData.forEach((item: any, index: any) => {
          const row = [
            index + 1,
            item.deptName,
            item.deptDesc,
            item.isEnable ? 'Enabled' : 'Disabled',
          ];
          // Add data rows

          const escaped = row.map((val) => `"${String(val).replace(/"/g, '""')}"`);
          csvRows.push(escaped.join(','));
        });
        break;
      case 'active':
        fileName = 'Department_Master_Active';
        csvRows.push('Deartment Master Active');
        csvRows.push('');
        csvRows.push('');
        headers = ['SR.NO', 'DEPARTMENT NAME', 'DEPARTMENT DESCRIPTION'];
        csvRows.push(headers.join(','));
        this.cloneDepartmentData.forEach((item: any, index: any) => {
          const row = [
            index + 1,
            item.deptName,
            item.deptDesc,
          ];
          const escaped = row.map((val) => `"${String(val).replace(/"/g, '""')}"`);
          csvRows.push(escaped.join(','));
        });
        break;
      case 'pending':
        fileName = 'Department_Master_pending';
        csvRows.push('Department Master Pending');
        csvRows.push('');
        csvRows.push('');
        headers = ['SR.NO', 'DEPARTMENT NAME', 'DEPARTMENT DESCRIPTION', 'STATUS', 'MAKER ACTION', 'MAKER DETAILS ', 'MAKER DATE & TIME', 'PENDING SINCE'];
        csvRows.push(headers.join(','));
        this.cloneDepartmentData.forEach((item: any, index: any) => {
          const row = [
            index + 1,
            item.deptName?item.deptName:'',
            item.deptDesc?item.deptDesc:'',
            item.isEnable ? 'Enabled' : 'Disabled',
            item.makerAction?item.makerAction:'',
            index + 1 + "-" + item.makerUserName + "-" + item.makerUserRole,
            item.makerDateTime?dayjs(new Date(item.makerDateTime)).format('DD-MM-YYYY hh:mm A'):'',
            item.pendingSince == -1 ? 'Today': item.pendingSince == 1 ? item.pendingSince+' Day':item.pendingSince+' Days'
          ];
          const escaped = row.map((val) => `"${String(val).replace(/"/g, '""')}"`);
          csvRows.push(escaped.join(','));
        });
        break;
        case 'audit':
        fileName = 'Department_Master_Complete_Audit';
        csvRows.push('Department Master Audit');
        csvRows.push('');
        csvRows.push('');
        headers = ['SR.NO', 'DEPARTMENT NAME', 'DEPARTMENT DESCRIPTION', 'STATUS', 'MAKER ACTION', 'MAKER DETAILS ', 'MAKER DATE & TIME', 'CHECKER DETAILS ', 'CHECKER DATE & TIME', 'CHECKER ACTION'];
        csvRows.push(headers.join(','));
        this.cloneDepartmentData.forEach((item: any, index: any) => {
          const row = [
            index + 1,
            item.deptName?item.deptName:'',
            item.deptDesc?item.deptDesc:'',
            item.isEnable ? 'Enabled' : 'Disabled',
            item.makerAction?item.makerAction:'',
            index + 1 + "-" + item.makerUserName + "-" + item.makerUserRole,
            item.makerDateTime?dayjs(new Date(item.makerDateTime)).format('DD-MM-YYYY hh:mm A'):'',
            item.checkerRemarks=='Auto Approved' ? 'Approved - SYSTEM ':'',
            item.checkerDateTime?dayjs(new Date(item.checkerDateTime)).format('DD-MM-YYYY hh:mm A'):'',
           item.checkerAction === 1 ? 'Approved': item.checkerAction === 0 ? 'Pending' : item.checkerAction === 2 ? 'Rejected' : ''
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
    a.download = `${fileName}_${this.authService.getFormattedDate()}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  DownloadCSV() {
    this.PrepareDataForRoleCsv();
  }

  ResetForm() {
  this.departmentForm.get('dateRange')?.setValue(null);
    // this.departmentForm.get('toDate')?.setValue(new Date());
    this.cloneDepartmentData = [];
    this.departmentData = [];
  }

  openAddDepartmentModal() {
    this.isEditModeOpen = false; // Reset to Add mode
    this.departmentAddUpdateForm.reset(); // Optional: clear the form
    this.isVisibleAddUpdateForm = true;
  }

  AddEditDepartment(e: Event) {
    let payload = {};
    if (!this.isEditModeOpen) {
      payload = {
        deptName: this.departmentAddUpdateForm.get('departmentName')?.value,
        deptDesc: this.departmentAddUpdateForm.get('departmentDesc')?.value,
        isEnable: 0,
        parentId: 0,
        actionFlag: "Add",
        browserToken: ''
      }
      this.AddUpdateDepartment(payload);

    }
    else {
      

    if (
      this.departmentAddUpdateForm.get('departmentName')?.value === this.currentEditAbleDepartment.deptName &&
      this.departmentAddUpdateForm.get('departmentDesc')?.value === this.currentEditAbleDepartment.deptDesc &&
      this.departmentAddUpdateForm.get('isEnable')?.value === this.currentEditAbleDepartment.isEnable
    ) {
      this.notificationService.remove();
      this.notificationService.info('Information','No changes detected. Please modify the form before updating.');
    }else{
          this.showConfirm();
    }
    }

  }
  GetEditMode(data: any) {
    this.isEditModeOpen = true;
    let payload = {
      parentId:data.parentId,
      browserToken: ''
    }
  this.getEditDepartMentDataSubscription=this.masterService.GetDeptListMstOnUpdate(payload).subscribe((res: any) => {
      if (res.data?.responseStatus.status == "success") {
        this.currentEditAbleDepartment = res.data?.data?.deptMstDetailsList[0];
        this.departmentAddUpdateForm.get('departmentName')?.setValue(this.currentEditAbleDepartment.deptName);
        this.departmentAddUpdateForm.get('departmentDesc')?.setValue(this.currentEditAbleDepartment.deptDesc);
        this.departmentAddUpdateForm.get('isEnable')?.setValue(this.currentEditAbleDepartment.isEnable);
        this.isVisibleAddUpdateForm = true;
      }
    })
  }

  AddUpdateDepartment(payload:any={}) {
    if(this.departmentAddUpdateForm.invalid){
       Object.values(this.departmentAddUpdateForm.controls).forEach((control) => {
        if (control.invalid) {
          control.markAsDirty();
          control.updateValueAndValidity({ onlySelf: true });
        }
      });


    }else{
        this.addUpdateDeptSubscription=this.masterService.AddUpdateDept(payload).subscribe((res: any) => {
      if (res.data?.responseStatus.status == "success") {
        this.notificationService.remove();
        this.notificationService.success('Success', res.data.responseStatus.message);
        this.isVisibleAddUpdateForm = false;
        this.GetMasterDepartmentOrActiveData('all');
        this.departmentAddUpdateForm.reset();
        this.isEditModeOpen = false;
      }
      else if (res.data?.responseStatus.status == "failed") {
        this.notificationService.remove();
        this.notificationService.error('Failed', res.data?.responseStatus.message);
      }
    })
    }
    
  }

  showConfirm(): void {
    this.modal.confirm({
      nzTitle: 'Are you sure you want to update department details?',
      nzContent: '',
      nzOkText: 'Yes',
      nzCancelText: 'No',
      nzOnOk: () => {
        let payload = {
          deptName: this.departmentAddUpdateForm.get('departmentName')?.value,
          deptDesc: this.departmentAddUpdateForm.get('departmentDesc')?.value,
          isEnable: this.departmentAddUpdateForm.get('isEnable')?.value == true ? 0 : 1,
          parentId: this.currentEditAbleDepartment.id,
          actionFlag: "Update",
          browserToken: ''
        }
        this.AddUpdateDepartment(payload);
      },
      nzOnCancel: () => {
        // console.log('Cancelled');
      }
    });
  }

    GetEditModeForChecker(data: any) {
    this.isEditModeOpen = true;
    let payload = {
      parentId: data.id,
      browserToken: ''
    }
  this.auditUpdateSubscription=this.masterService.GetDeptListHistOnUpdate(payload).subscribe((res: any) => {
      if (res.data?.responseStatus.status == "success") {
        this.isVisibleCheckerModal=true;
        this.currentEditAbleDepartment = res.data?.data?.deptHistDetailsList[0];
        this.awatingCheckerApproveRejectForm.reset();
        this.awatingCheckerApproveRejectForm.get('departmentName')?.setValue(this.currentEditAbleDepartment.deptName);
        this.awatingCheckerApproveRejectForm.get('departmentDesc')?.setValue(this.currentEditAbleDepartment.deptDesc);
        this.awatingCheckerApproveRejectForm.get('isEnable')?.setValue(this.currentEditAbleDepartment.isEnable);
        this.awatingCheckerApproveRejectForm.get('makerAction')?.setValue(this.currentEditAbleDepartment.makerAction);
        this.awatingCheckerApproveRejectForm.get('makerDetails')?.setValue(this.currentEditAbleDepartment.makerUserId+"-"+this.currentEditAbleDepartment.makerUserName+"-"+this.currentEditAbleDepartment.makerUserRole);
        this.awatingCheckerApproveRejectForm.get('makerDateTime')?.setValue(dayjs(new Date(this.currentEditAbleDepartment.makerDateTime)).format('DD-MM-YYYY hh:mm:ss A'));
        this.awatingCheckerApproveRejectForm.get('departmentName')?.disable();
        this.awatingCheckerApproveRejectForm.get('departmentDesc')?.disable();
        this.awatingCheckerApproveRejectForm.get('isEnable')?.disable();
        this.awatingCheckerApproveRejectForm.get('makerAction')?.disable();
        this.awatingCheckerApproveRejectForm.get('makerDetails')?.disable();
        this.awatingCheckerApproveRejectForm.get('makerDateTime')?.disable();
      }
    })
  }

   showConfirmForChecker(): void {
    if(this.awatingCheckerApproveRejectForm.invalid){

      Object.values(this.awatingCheckerApproveRejectForm.controls).forEach((control) => {
        const controlName = Object.keys(this.awatingCheckerApproveRejectForm.controls).find(
           key => this.awatingCheckerApproveRejectForm.get(key) === control
           );

            if (controlName === 'checkerAction' || controlName === 'remarks') {
            control.markAsDirty();
            control.updateValueAndValidity();
            }
        if (control.invalid) {
          control.markAsDirty();
          control.updateValueAndValidity({ onlySelf: true });
        }
      });
        
    }else{
      this.modal.confirm({
      nzTitle: 'Are you sure you want to update department details?',
      nzContent: '',
      nzOkText: 'Yes',
      nzCancelText: 'No',
      nzOnOk: () => {
        let payload={
        browserToken:'',
        checkerAction:this.awatingCheckerApproveRejectForm.get('checkerAction')?.value,
        checkerRemarks:this.awatingCheckerApproveRejectForm.get('remarks')?.value,
        parentId:this.currentEditAbleDepartment.id
      }
       this.ApproveRejectDept(payload);
      },
      nzOnCancel: () => {
        // console.log('Cancelled');
      }
    });
    }
    
  }

  ApproveRejectDept(payload:any){
    
     this.addUpdateSubscription=this.masterService.ApproveRejectDept(payload).subscribe((res:any)=>{
            if(res.data.responseStatus.status=="success")
            {   
                this.notificationService.remove();
                this.notificationService.success('Success',res.data.responseStatus.message);
                this.isEditModeOpen=false;
                this.currentEditAbleDepartment={};
                this.isVisibleCheckerModal=false;
                this.GetCheckerPendingList();
            }
            else{
                this.notificationService.remove();
                this.notificationService.info('Information',res.data.responseStatus.message);
            }
      })
    
  }

  requiredAndNotMinusOneValidator(control: AbstractControl) {
  const value = control.value;
  if (value === null || value === undefined || value === '' || value === -1 || value==="-1") {
    return { requiredAndNotMinusOne: true };
  }
  return null;
}
}

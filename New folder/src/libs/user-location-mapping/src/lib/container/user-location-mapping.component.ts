import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { select, Store } from '@ngrx/store';
import { initUserRoleLocationMapping, loadPendingUser, loadUserRole, MappingDataList, SavePayload, selectAllUserRolesList, selectEmailId, selectMappingDataList, selectUserName, selectUserRoleLocationMappingLoaded, userDetailsCount, UserMappingPayload, UserRoleLocationDetails, UserRoleLocationMappingDTO } from '@tz_um/user-location-mapping';
import { NzModalRef, NzModalService } from 'ng-zorro-antd/modal';
import { finalize, map, Observable, Subject, take, takeUntil } from 'rxjs';
import { UserRoleLocationMappingService } from '../services/user-role-location-mapping.service';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { EditUserRoleLocationMappingComponent } from '../component/edit-user-role-location-mapping/edit-user-role-location-mapping.component';
import { NavigationExtras, Router } from '@angular/router';
import { CheckerRemarksComponent } from '../component/checkerRemarks/checkerRemarks.component';
import { AuditTrailComponent } from '../component/audit-trail/audit-trail.component';
import { UserRoleLocationMappingTableComponent } from '../component/user-role-location-mapping-table/user-role-location-mapping-table.component';

// ... all imports remain unchanged

@Component({
  selector: 'lib-user-location-mapping',
  standalone: false,
  templateUrl: './user-location-mapping.component.html',
  styleUrl: './user-location-mapping.component.less',
})
export class UserLoactionMappingComponent implements OnInit {
  frmUserMapping!: FormGroup;
  loadedShow$!: Observable<boolean>;
  showSecondForm = false;
  showTable = false;
  showSelect = false
  secondFormGroup!: FormGroup;
  isAuditDisabled = true;
  filterStatus: string = 'all';
  empId!: string;
  checkerRemarks = '';
  checkerAction = '';
  currentAction = '';
  actionTaken = '';
  role: string | undefined = '';
  pendingCheckerApprovalCount$: Observable<number>;
  userRoleLocationMappingDTO$!: Observable<UserRoleLocationMappingDTO | null | undefined>;
  mappingDataList: MappingDataList[] = [];
  updatedDataList: MappingDataList[] = [];
  pendingUserList: MappingDataList[] = [];
  updatedMappingData: any;
  updatedList: any;
  userRoleLocationDetails: UserRoleLocationDetails[] = [];
  isAuditDisabled$!: Observable<boolean>;
  setOfCheckedId: Set<MappingDataList> = new Set<MappingDataList>();
  resetSelectionKey: number = Date.now();
  @ViewChild('UserRoleLocationMappingTableComponent') UserRoleLocationMappingTableComponent!: UserRoleLocationMappingTableComponent;
  isSaveDisabled = true;
  hasInput = false;
  searchClicked = false;
  isTango = process.env['TZ_UM_TANGO']

  constructor(
    private store: Store,
    private router: Router,
    private modalService: NzModalService,
    private userService: UserRoleLocationMappingService,
    private notification: NzNotificationService,
    private cdRef: ChangeDetectorRef,
  ) {
    this.loadedShow$ = this.store.select(selectUserRoleLocationMappingLoaded);
    this.pendingCheckerApprovalCount$ = this.store.pipe(select(userDetailsCount));

    this.userRoleLocationMappingDTO$ = this.store.select(selectAllUserRolesList);

    this.store
      .select(selectUserName)
      .pipe(takeUntil(this.destroy$))
      .subscribe((userName) => {
        if (this.frmUserMapping) {
          this.frmUserMapping.get('userName')?.setValue(userName);
        }
      });

    this.store
      .select(selectEmailId)
      .pipe(takeUntil(this.destroy$))
      .subscribe((emailId) => {
        if (this.frmUserMapping) {
          this.frmUserMapping.get('emailId')?.setValue(emailId);
        }
      });

    this.frmUserMapping = new FormGroup({
      empID: new FormControl('', [Validators.required]),
      filterStatus: new FormControl('all'),
    });

    this.secondFormGroup = new FormGroup({
      userName: new FormControl({ value: '', disabled: true }),
      emailId: new FormControl({ value: '', disabled: true }),
    });
  }

  private destroy$ = new Subject<void>();
  private modalRef: NzModalRef | null = null;

  ngOnInit(): void {
    this.setOfCheckedId.clear();
    this.showTable = false
    this.frmUserMapping.get('filterStatus')?.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((status) => {
      this.filterStatus = status;
      this.setOfCheckedId.clear();
      this.empId = this.frmUserMapping.get('empID')?.value || '';

      if (status === 'pending') {
        this.frmUserMapping.get('empID')?.disable();
        const payload = {
          empId: this.empId,
          userId: this.frmUserMapping.value.userId,
          searchType: 'Awaiting-Approval'
        };
        this.store.dispatch(loadPendingUser({ payload }));
        this.showSecondForm = true;
        this.showTable = true
      } else if (status === 'all') {
        this.frmUserMapping.get('empID')?.enable();
        this.getlist();
      }
    });
  }

  getlist() {
    const userRolePayload: UserMappingPayload = {
      empId: this.frmUserMapping.value.empID,
      userId: this.frmUserMapping.value.userId
    };

    this.store.dispatch(loadUserRole({ payload: userRolePayload }));

   

    this.userRoleLocationMappingDTO$.pipe(takeUntil(this.destroy$)).subscribe({
      next: (data) => {
        this.isAuditDisabled = false;
        this.mappingDataList = data?.mappingDataList || [];
        if(data?.mappingDataList){
           this.showSecondForm = true;
          this.showTable = true
          this.showSelect = true 
        }

        if (data) {
          this.secondFormGroup.patchValue({
            userName: data.userName,
            emailId: data.emailId,
          });
        }
      },
      error: (error) => {
        console.error('Error loading user role:', error);
      },
    });

    this.frmUserMapping.get('filterStatus')?.setValue('all', { emitEvent: false });
  }

  searchForm(): void {
    if (this.frmUserMapping.valid) {
      const currentFilter = this.frmUserMapping.get('filterStatus')?.value;

      if (currentFilter === 'pending') {
        this.frmUserMapping.get('filterStatus')?.setValue('all');
      } else if (currentFilter === 'all') {
        this.getlist();
      }

      this.searchClicked = true;
    } else {
      Object.values(this.frmUserMapping.controls).forEach((control) => {
        if (control.invalid) {
          control.markAsDirty();
          control.updateValueAndValidity({ onlySelf: true });
        }
      });
    }
  }

  loadPendingCheckerApproval(): void {
    this.resetSelectionKey = Date.now();
    this.frmUserMapping.get('filterStatus')?.setValue('pending');
  }

  editLocations(mappingDataListItem: MappingDataList) {
    const modal: NzModalRef = this.modalService.create({
      nzTitle: 'Locations: ' + mappingDataListItem.roleName,
      nzContent: EditUserRoleLocationMappingComponent,
      nzOkText: 'Save',
      nzCancelText: 'Cancel',
      nzBodyStyle: { overflowY: 'scroll' },
      nzMaskClosable: false,
      nzOnOk: () => {
        const componentInstance = modal.getContentComponent() as EditUserRoleLocationMappingComponent;
        const form = componentInstance.frmEditUserMapping;

        if (form.invalid) {
          Object.values(form.controls).forEach(control => {
            if (control.invalid) {
              control.markAsDirty();
              control.updateValueAndValidity({ onlySelf: true });
            }
          });
          return false;
        }

        return this.save(modal);
      }
    });

    modal.componentInstance!.mappingDataListItem = mappingDataListItem;
    modal.componentInstance!.status = this.frmUserMapping.get('filterStatus')?.value || '';
    modal.componentInstance!.formSubmitted.subscribe((updatedMapping: MappingDataList) => {
      this.updatedDataList = [updatedMapping];
      this.isSaveDisabled = false;
    });

    this.modalRef = modal;

    modal.afterOpen.subscribe(() => {
      const userInstance = modal.getContentComponent() as EditUserRoleLocationMappingComponent;
      if (userInstance && mappingDataListItem) {
        const otherLocationsArray = mappingDataListItem.otherSolLocation
          ? mappingDataListItem.otherSolLocation.split(',').map(loc => loc.trim())
          : [];

        userInstance.frmEditUserMapping.setValue({
          otherlocations: otherLocationsArray,
          location: mappingDataListItem.baseSolLocation,
          checkerAction: '',
          checkerRemarks: ''
        });
      }
    });
  }

  save(modal: NzModalRef) {
    if (this.frmUserMapping.get('filterStatus')?.value === 'pending') {
      const isHandled = this.handleSave(modal);
        if (!isHandled) {
          return false; 
        }

      const savePayload: SavePayload = {
        empId: this.frmUserMapping.getRawValue().empID,
        mappingDataList: this.pendingUserList,
      };

      this.userService.updateMappingDetails(savePayload).subscribe((response: any) => {
        if (response.responseStatus.status === 'success') {
          const payload = {
            empId: this.frmUserMapping.get('empID')?.value || '',
            userId: this.frmUserMapping.value.userId,
            searchType: 'Awaiting-Approval'
          };
          this.pendingUserList = [];
          this.store.dispatch(loadPendingUser({ payload }));
          this.notification.remove();
          this.notification.success('Success', 'User-Role-Location mapping updated successfully.');
          this.UserRoleLocationMappingTableComponent.resetSelection();
        }
      });
      return true
    } else {
    return this.handleSave(modal);
    }
  }

  handleSave(modal: NzModalRef): boolean {
    const editUserRole = modal.getContentComponent() as EditUserRoleLocationMappingComponent;
    Object.values(editUserRole.frmEditUserMapping.controls).forEach(control => {
      control.markAsDirty();
      control.updateValueAndValidity({ onlySelf: true });
    });

    if (editUserRole.frmEditUserMapping.invalid) return false;

    const baseSolLocation = editUserRole.frmEditUserMapping.controls['location'].value;
    const baseSolId = (baseSolLocation?.split('-') || [''])[0];
    const otherSolLocation = editUserRole.frmEditUserMapping.controls['otherlocations'].value || [];
    const combinedOtherSolLoc = otherSolLocation.join(',');
    const isPending = this.frmUserMapping.get('filterStatus')?.value === 'pending';

    this.role = editUserRole.mappingDataListItem?.roleName;
    this.checkerAction = editUserRole.frmEditUserMapping.controls['checkerAction'].value || '';
    this.checkerRemarks = editUserRole.frmEditUserMapping.controls['checkerRemarks'].value || '';
    if (!isPending) {
    const originalMapping = this.mappingDataList.find(item => item.roleName === this.role);

    if (
      originalMapping &&
      originalMapping.baseSolLocation === baseSolLocation &&
      originalMapping.otherSolLocation === combinedOtherSolLoc
    ) {
      this.notification.remove();
      this.notification.info('Information', 'No changes detected. Please edit location before saving.');
      return false;
    }
  }
    this.mappingDataList = this.mappingDataList.map((mappingData) => {
      if (mappingData.roleName === this.role) {
        const updatedMappingData = {
          ...mappingData,
          baseSolId: baseSolId || '',
          baseSolLocation: baseSolLocation || '',
          otherSolLocation: combinedOtherSolLoc,
          checkerAction: isPending ? this.checkerAction : '',
          checkerRemarks: isPending ? this.checkerRemarks : ''
        };

        if (isPending) {
          this.pendingUserList = [updatedMappingData];
        } else {
          const index = this.updatedDataList.findIndex(item => item.roleName === this.role);
          if (index > -1) {
            this.updatedDataList[index] = updatedMappingData;
          } else {
            this.updatedDataList.push(updatedMappingData);
          }
        }

        return updatedMappingData;
      }

      return mappingData;
    });

    return true;
  }

  saveList() {
    if (!this.updatedDataList || this.updatedDataList.length === 0) {
      this.notification.remove();
      this.notification.info("Information", "No changes detected. Please edit the locations before saving.");
      return;
    }

    const savePayload: SavePayload = {
      empId: this.frmUserMapping.getRawValue().empID,
      mappingDataList: this.updatedDataList,
    };

    this.userService.updateMappingDetails(savePayload).pipe(
      finalize(() => {
        this.updatedDataList = [];
        this.updatedMappingData = [];
        this.updatedList = [];
        this.hasInput = false;
      })
    ).subscribe((response: any) => {
      if (response.responseStatus.status === 'success') {
        this.notification.remove();
        this.notification.success('Success', 'User-Role-Location mapping updated successfully.');
        this.getlist();
      }
    });
  }

  cancel() {
    this.store.dispatch(initUserRoleLocationMapping());
    this.frmUserMapping.reset();
    this.secondFormGroup.reset();
    this.frmUserMapping.get('filterStatus')?.setValue('all', { emitEvent: false });
    this.hasInput = false;
    this.searchClicked = false;
    this.isSaveDisabled = true;
    this.showSecondForm = false;
    this.showSelect = false;
    this.showTable = false;

  }

  actionAfterComment(currentAction: any) {
    this.currentAction = currentAction;
    const checkedIdArr = [...this.setOfCheckedId];

    if (checkedIdArr.length > 0) {
      const modalRef = this.modalService.create({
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
            const checkedItemsWithMeta = [...this.setOfCheckedId].map(item => ({
              ...item,
              checkerRemarks: this.checkerRemarks,
              checkerAction: currentAction
            }));

            const savePayload: SavePayload = {
              empId: this.frmUserMapping.getRawValue().empID,
              mappingDataList: checkedItemsWithMeta,
            };

            this.userService.updateMappingDetails(savePayload).subscribe((response: any) => {
              if (response.responseStatus.status === 'success') {
                this.UserRoleLocationMappingTableComponent?.resetSelection();
                const payload = {
                  empId: this.frmUserMapping.get('empID')?.value || '',
                  userId: this.frmUserMapping.value.userId,
                  searchType: 'Awaiting-Approval'
                };
                this.notification.remove();
                this.notification.success('Success', 'User-Role-Location mapping updated successfully.');
                this.store.dispatch(loadPendingUser({ payload }));
                this.setOfCheckedId.clear();
              // this.UserRoleLocationMappingTableComponent.resetSelection();

              }
              // this.UserRoleLocationMappingTableComponent.resetSelection();

            });

            return true;
          } else {
            this.notification.remove();
            this.notification.warning('Alert', 'Please Enter Minimum 5 Characters Remark', { nzDuration: 5000 });
            modalComponent.commentFrm.get('custRemark')?.markAsDirty();
            return false;
          }
        }
      });
    } else {
      this.notification.remove();
      this.notification.warning("Alert", 'Please Select at least One Request');
    }
  }

  onGo(): void {
    event?.preventDefault();
    const payload = {
      empId: this.frmUserMapping.value.empID,
      action: 'getUserRoleLocationAudit',
    };

    this.userService.getUserRoleLocationAudit(payload).subscribe((res: any) => {
      if (res.data?.responseStatus.status == "success") {
        const modal: NzModalRef = this.modalService.create({
          nzTitle: 'Audit Trail',
          nzWidth: '70vw',
          nzContent: AuditTrailComponent,
          nzFooter: null,
          nzMaskClosable: false
        });
        modal.componentInstance.userRoleLocationDetails = res.data.data.userRoleLocationDetails;
      } else {
        this.notification.remove();
        this.notification.info("Information", res.data.responseStatus.message);
      }
    });
  }

  onCheckedIdsChange(checkedIds: Set<MappingDataList>) {
    this.setOfCheckedId = checkedIds;
  }

  onUserInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    let value = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const control = this.frmUserMapping.get('empID');
    this.hasInput = value.length > 0;

    if (control) {
      control.setValue(value, { emitEvent: false });
      control.updateValueAndValidity();
    }
  }
  

}


import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { Store } from '@ngrx/store';
import { MappingDataList, selectMappingDataList } from '@tz_um/user-location-mapping';
import dayjs from 'dayjs';
import { NzModalRef, NzModalService } from 'ng-zorro-antd/modal';
import { Observable } from 'rxjs';
import { UserRoleAwaitingauditComponent } from '../user-role-awaitingaudit/user-role-awaitingaudit.component';
import { UserRoleLocationMappingService } from '../../services/user-role-location-mapping.service';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { selectUser } from '@auth';

@Component({
  selector: 'lib-user-role-location-mapping-table',
  standalone: false,
  templateUrl: './user-role-location-mapping-table.component.html',
  styleUrl: './user-role-location-mapping-table.component.less',
})

export class UserRoleLocationMappingTableComponent implements OnInit{
  @Input() mappingDataListItem!:  MappingDataList[] ;
  @Input() loaded: boolean | null = false;
  @Input() filterStatus!: string
  @Input() empId!:string
  @Input() showTable: boolean = false
  selectedRows: Set<number> = new Set();
  allChecked: boolean = false;
  currentUserLoggedInId!:number
  canSelectAll = false;
  checked = false;
  loading = false;
  indeterminate = false;
  setOfCheckedItems = new Set<MappingDataList>();
   @Input() resetSelectionTrigger!: number;

@Output() selectedItemsChange = new EventEmitter<Set<MappingDataList>>();

  @Output() editForm = new EventEmitter<MappingDataList>();
  listOfColumn = [
    {
      title: 'ROLE NAME',
      compare: (a: MappingDataList, b: MappingDataList) =>
        (a.roleName || '').localeCompare(b.roleName || ''),
      priority: false,
    },
    {
      title: 'GRANTED',
      compare: (a: MappingDataList, b: MappingDataList) =>
        (a.isGranted || '').localeCompare(b.isGranted || ''),
      priority: false,
    },
    {
      title: 'BASE LOCATION',
      compare: (a: MappingDataList, b: MappingDataList) =>
        (a.baseSolLocation || '').localeCompare(b.baseSolLocation || ''),
      priority: false,
    },
    {
      title: 'OTHER LOCATION',
      compare: (a: MappingDataList, b: MappingDataList) =>
        (a.otherSolLocation || '').localeCompare(b.otherSolLocation || ''),
      priority: false,
    },
    {
      title: 'LAST ACTION',
      compare: (a: MappingDataList, b: MappingDataList) =>
        (a.lastAction || '').localeCompare(b.lastAction || ''),
      priority: false,
    },
    {
      title: 'ACTION ON',
      compare: (a: MappingDataList, b: MappingDataList) =>
        (a.lastUpdate || '').localeCompare(b.lastUpdate || ''),
      priority: false,
    },
    {
      title: 'ACTION BY',
      compare: (a: MappingDataList, b: MappingDataList) =>
        (a.userIdName || '').localeCompare(b.userIdName || ''),
      priority: false,
    },
  ];
  // mappingDataList$: Observable<MappingDataList[] | undefined>;

  ngOnInit(): void {
      this.checked = false;
     this.store.select(selectUser).subscribe((uRole: any) => {
      this.currentUserLoggedInId = uRole?.userId || '';
      // console.log(this.currentUserLoggedInId);
    });

  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['filterStatus']) {
      this.setOfCheckedItems.clear();
      this.checked = false;
      this.indeterminate = false;
      this.selectedItemsChange.emit(new Set(this.setOfCheckedItems));
    }
  }
   resetSelection(): void {
      this.setOfCheckedItems.clear();
      this.checked = false;
      this.indeterminate = false;
    }
  isItemChecked(item: MappingDataList): boolean {
  return [...this.setOfCheckedItems].some(i => i.roleName === item.roleName);
}
 onAllChecked(checked: boolean): void {
  this.mappingDataListItem
    .filter(({ isEditable }) => isEditable !== '0')
    .forEach(({ roleName }) => this.updateCheckedSet(roleName, checked));
  this.refreshCheckedStatus();
  this.selectedItemsChange.emit(new Set(this.setOfCheckedItems));
}


  updateCheckedSet(role: string, checked: boolean): void {
  const item = this.mappingDataListItem.find(i => i.roleName === role);
  if (!item) return;

  if (checked) {
    this.setOfCheckedItems.add(item);
  } else {
    this.setOfCheckedItems.forEach((value) => {
      if (value.roleName === role) {
        this.setOfCheckedItems.delete(value);
      }
    });
  }

  this.selectedItemsChange.emit(new Set(this.setOfCheckedItems)); // emit entire selected item list
}

  refreshCheckedStatus(): void {
  const listOfEnabledData = this.mappingDataListItem.filter(({ isEditable }) => isEditable !== '0');

  this.checked = listOfEnabledData.every(({ roleName }) =>
    [...this.setOfCheckedItems].some(item => item.roleName === roleName)
  );

  this.indeterminate =
    listOfEnabledData.some(({ roleName }) =>
      [...this.setOfCheckedItems].some(item => item.roleName === roleName)
    ) && !this.checked;
}

   onItemChecked(role: string, checked: boolean): void {
    this.updateCheckedSet(role, checked);
    this.refreshCheckedStatus();
  }

  editLocations(mappingDataListItem: MappingDataList) {
    this.editForm.emit(mappingDataListItem);
  }

  formatDate(timestamp: string | number): string {
    const time = typeof timestamp === 'string' ? Number(timestamp) : timestamp;
    return dayjs(time).format('YYYY-MM-DD HH:mm:ss a');
  }

   getAudit(data : MappingDataList): void {
    event?.preventDefault();
    const payload ={
      empId:this.empId,
      roleName:data.roleName
    }

      this.userService.getAllPendingUserRoleLocationAudit(payload).subscribe((res: any) => {
      if (res.data?.responseStatus.status == "success") {

         const modal: NzModalRef = this.modalService.create({
            nzTitle: 'Audit Trail',
            nzWidth: '70vw',
            // nzBodyStyle: { height: 'calc(100vh - 250px)' },
            nzContent: UserRoleAwaitingauditComponent,
            nzFooter:null
          });
          modal.componentInstance.auditData = res.data.data.pendingDataList;

      }
      else {
        this.nzNotificationService.remove();
        this.nzNotificationService.info("Information", res.data.responseStatus.message);
      }
    })
    
    
  }



  constructor(private store : Store,
    private modalService: NzModalService,
    private userService: UserRoleLocationMappingService,
    private nzNotificationService: NzNotificationService
  ){
    // this.mappingDataList$ = this.store.select(selectMappingDataList)
  }
  
}
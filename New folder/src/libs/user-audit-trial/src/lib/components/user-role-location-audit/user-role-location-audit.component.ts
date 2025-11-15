import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { UserAuditTrialService } from '../../services/user-audit-trial.service';
import dayjs from 'dayjs';
import { UserRoleLocationDetails } from '@tz_um/user-audit-trial';

@Component({
  selector: 'lib-user-role-location-audit',
  standalone: false,
  templateUrl: './user-role-location-audit.component.html',
  styleUrl: './user-role-location-audit.component.less',
})
export class UserRoleLocationAuditComponent {
  locationauditform!:FormGroup
  userRoleLocationDetails :UserRoleLocationDetails[] = [];
  
   public listOfColumns = [
      {
        title: 'Role Name',
        compare: (a: UserRoleLocationDetails, b: UserRoleLocationDetails) =>
          (a.roleName || '').localeCompare(b.roleName || ''),
        priority: false,
        width: '100px',
      },
      {
        title: 'Base Location',
        compare: (a: UserRoleLocationDetails, b: UserRoleLocationDetails) =>
          (a.baseLocation || '').localeCompare(b.baseLocation || ''),
        priority: false,
        width: '150px',
      },
      {
        title: 'Other Location',
        compare: (a: UserRoleLocationDetails, b: UserRoleLocationDetails) =>
          (a.otherSolLocation || '').localeCompare(b.otherSolLocation || ''),
        priority: false,
        width: '150px',
      },
      {
        title: 'Action Taken',
        compare: (a: UserRoleLocationDetails, b: UserRoleLocationDetails) =>
          (a.actionTaken || '').localeCompare(b.actionTaken || ''),
        priority: false,
        width: '400px',
      },
      {
        title: 'Action On',
        compare: (a: UserRoleLocationDetails, b: UserRoleLocationDetails) => {
          const dateA = a.actionOn
            ? new Date(a.actionOn).getTime()
            : 0;
          const dateB = b.actionOn
            ? new Date(b.actionOn).getTime()
            : 0;
          return dateA - dateB;
        },
        priority: false,
        width: '200px',
      },
      {
        title: 'Action By ',
        compare: (a: UserRoleLocationDetails, b: UserRoleLocationDetails) =>
          (a.actionBy || '').localeCompare(b.actionBy || ''),
        priority: false,
        width: '300px',
      },
      
    ];

  disabledDate = (current: Date): boolean => {
    return current && current > new Date();
  };
  
  onGo(){

    const range = this.locationauditform.get('dateRange')?.value;
        let fromDate = range?.[0] ? dayjs(range[0]).format('DD-MM-YYYY') : null;
        let toDate = range?.[1] ? dayjs(range[1]).format('DD-MM-YYYY') : null;
        const userId = this.locationauditform.get('filterStatus')!.value === 'userId' ? this.locationauditform.get('userId')?.value || '' : '';

    const payload = {
      fromDate : fromDate,
      toDate : toDate,
      userId : userId,
      action : 'getUserRoleLocationAudit',
    }
    this.userReportService.getUserRoleLocationAudit(payload).subscribe((res:any) => {
      if(res.data.responseStatus.status === 'success'){
        this.userRoleLocationDetails = res.data.data.userRoleLocationDetails
      }

    })
  }
  
  reset(){
    this.locationauditform.reset();
    this.userRoleLocationDetails = []
  }

  constructor(private userReportService : UserAuditTrialService){
    this.locationauditform = new FormGroup({
      filterStatus: new FormControl('all', ),
      userId: new FormControl('', Validators.required),
      dateRange: new FormControl('', Validators.required),

    })
  }
}

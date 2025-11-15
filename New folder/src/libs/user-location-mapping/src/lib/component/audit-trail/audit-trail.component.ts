import { Component, Input, OnInit } from '@angular/core';
import { UserRoleLocationDetails } from '@tz_um/user-location-mapping';
import { UserRoleLocationMappingService } from '../../services/user-role-location-mapping.service';

@Component({
  selector: 'lib-audit-trail',
  standalone: false,
  templateUrl: './audit-trail.component.html',
  styleUrl: './audit-trail.component.less',
})
export class AuditTrailComponent implements OnInit {
  @Input() userRoleLocationDetails :UserRoleLocationDetails[] = [];
  
   public listOfColumns = [
      {
        title: 'ROLE NAME',
        compare: (a: UserRoleLocationDetails, b: UserRoleLocationDetails) =>
          (a.roleName || '').localeCompare(b.roleName || ''),
        priority: false,
        width: '140px',
      },
      {
        title: 'BASE LOCATION',
        compare: (a: UserRoleLocationDetails, b: UserRoleLocationDetails) =>
          (a.baseLocation || '').localeCompare(b.baseLocation || ''),
        priority: false,
        width: '150px',
      },
      {
        title: 'OTHER LOCATION',
        compare: (a: UserRoleLocationDetails, b: UserRoleLocationDetails) =>
          (a.otherSolLocation || '').localeCompare(b.otherSolLocation || ''),
        priority: false,
        width: '350px',
      },
      {
        title: 'ACTION TAKEN',
        compare: (a: UserRoleLocationDetails, b: UserRoleLocationDetails) =>
          (a.actionTaken || '').localeCompare(b.actionTaken || ''),
        priority: false,
        width: '200px',
      },
      {
        title: 'ACTION BY ',
        compare: (a: UserRoleLocationDetails, b: UserRoleLocationDetails) =>
          (a.actionBy || '').localeCompare(b.actionBy || ''),
        priority: false,
        width: '150px',
      },
      {
        title: 'ACTION ON',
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
        width: '160px',
      },
      
    ];

  ngOnInit(): void {
    // const state = history.state;
    // this.userRoleLocationDetails = state.userRoleLocationDetails
  }

  disabledDate = (current: Date): boolean => {
    return current && current > new Date();
  };
  
 
  
 

  constructor(private userService : UserRoleLocationMappingService){
   
  }
  
}

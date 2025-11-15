import { Route } from '@angular/router';
import { UserReportComponent } from './components/user-report/user-report.component';
import { UserActivityComponent } from './components/user-activity/user-activity.component';
import { UserStatusComponent } from './components/user-status/user-status.component';
import { UserRoleLocationAuditComponent } from './components/user-role-location-audit/user-role-location-audit.component';

export const userAuditTrialRoutes: Route[] = [
  {
    path: 'user-status',
    component: UserStatusComponent
  },
  {
    path: 'user-activities',
    component: UserActivityComponent
  },
  // {
  //     path:'user-role-location-audit',
  //     component:UserRoleLocationAuditComponent
  // }

];

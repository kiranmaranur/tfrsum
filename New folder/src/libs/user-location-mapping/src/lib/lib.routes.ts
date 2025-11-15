import { Route } from '@angular/router';
import { UserLoactionMappingComponent } from './container/user-location-mapping.component';
import { AuditTrailComponent } from './component/audit-trail/audit-trail.component';
// import { UserLocationMappingComponent } from './container/user-location-mapping.component';

export const userLocationMappingRoutes: Route[] = [
  /* { path: '', pathMatch: 'full', component: InsertYourComponentHere } */
  {
    path:'',component:UserLoactionMappingComponent
  },
  {
    path:'audit',component:AuditTrailComponent
  }
];

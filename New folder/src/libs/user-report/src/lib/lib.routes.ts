import { Route } from '@angular/router';
import { UserReportComponent } from './components/user-report/user-report.component';
import { UserWiseSolidReportComponent } from './components/user-wise-solid-report/user-wise-solid-report.component';

export const userReportRoutes: Route[] = [
  /* { path: '', pathMatch: 'full', component: InsertYourComponentHere } */
  {
    path:'user-report',component: UserReportComponent
  },
   {
    path:'user-wise-solid-report',component: UserWiseSolidReportComponent
  }
];

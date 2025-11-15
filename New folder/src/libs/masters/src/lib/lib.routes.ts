import { Route } from '@angular/router';
import { DepartmentMasterComponent } from './components/department-master/department-master.component';

export const mastersRoutes: Route[] = [
  { path: 'department-master', pathMatch: 'full', component: DepartmentMasterComponent } 
];

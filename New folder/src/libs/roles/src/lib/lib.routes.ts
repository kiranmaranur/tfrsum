import { Route } from '@angular/router';
import { RoleComponent } from './components/role/role/role.component';

export const rolesRoutes: Route[] = [
  { path: '', pathMatch: 'full', component: RoleComponent } 
];

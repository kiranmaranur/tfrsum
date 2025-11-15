import { Route } from '@angular/router';
import { UsersComponent } from './container/users/users.component';

export const usersRoutes: Route[] = [
   { path: '', pathMatch: 'full', component: UsersComponent } 
];

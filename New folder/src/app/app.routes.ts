import { Route } from '@angular/router';
import { authGuard, AuthModule } from '@auth';
import { LayoutComponent } from './layout/layout.component';

export const appRoutes: Route[] = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: '',
  },
  {
    path: '',
    loadChildren: () => AuthModule,
  },
  {
    path: '',
    component: LayoutComponent,
    children:[  
      {
        path: 'users',
        loadChildren: () => import('@tz_um/users').then((m) => m.UsersModule),
        canActivate: [authGuard],
      },  
      {
        path:'roles',
        loadChildren: () => import('@tz_um/roles').then((m) => m.RolesModule),
        canActivate: [authGuard],
      },
      {
         path:'config',
        loadChildren: () => import('@tz_um/configuration').then((m) => m.ConfigurationModule),
        canActivate: [authGuard],
      },
      {
          path:'',
          loadChildren:()=>import('@tz_um/user-audit-trial').then((m)=>m.UserAuditTrialModule),
          canActivate: [authGuard],
      },
      {
         path:'',
          loadChildren:()=>import('@tz_um/masters').then((m)=>m.MastersModule),
          canActivate: [authGuard],
      },
      {
        path:'user-location-mapping',
         loadChildren:()=>import('@tz_um/user-location-mapping').then((m)=>m.UserLocationMappingModule),
         canActivate: [authGuard],
      },
      {
        path:'user-report',
         loadChildren:()=>import('@tz_um/user-report').then((m)=>m.UserReportModule),
         canActivate: [authGuard],
      }
    ],
  },
 
];

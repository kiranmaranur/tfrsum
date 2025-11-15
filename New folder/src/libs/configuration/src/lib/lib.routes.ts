import { Route } from '@angular/router';
import { ConfigurationComponent } from './components/configuration/configuration.component';
import { AppMfaConfigComponent } from './components/app-mfa-config/app-mfa-config.component';

export const configurationRoutes: Route[] = [
  /* { path: '', pathMatch: 'full', component: InsertYourComponentHere } */
  { path: 'appConfig', pathMatch: 'full', component: ConfigurationComponent },
  { path: 'appMFAConfig', pathMatch: 'full', component: AppMfaConfigComponent },

];

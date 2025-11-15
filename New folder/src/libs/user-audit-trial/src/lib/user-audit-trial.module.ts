import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { userAuditTrialRoutes } from './lib.routes';
import { UserStatusComponent } from './components/user-status/user-status.component';
import { UserActivityComponent } from './components/user-activity/user-activity.component';
import { UserReportComponent } from './components/user-report/user-report.component';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromUserAuditTrial from './+state/user-audit-trial.reducer';
import { UserAuditTrialEffects } from './+state/user-audit-trial.effects';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '@shared';
import { UserRoleLocationAuditComponent } from './components/user-role-location-audit/user-role-location-audit.component';

@NgModule({
  imports: [
    ReactiveFormsModule,
    FormsModule,
    SharedModule,
    CommonModule,
    RouterModule.forChild(userAuditTrialRoutes),
    StoreModule.forFeature(
      fromUserAuditTrial.USER_AUDIT_TRIAL_FEATURE_KEY,
      fromUserAuditTrial.userAuditTrialReducer
    ),
    EffectsModule.forFeature([UserAuditTrialEffects]),
  ],
  declarations: [
    UserStatusComponent,
    UserActivityComponent,
    UserReportComponent,
    UserRoleLocationAuditComponent,
  ],
  providers: [DatePipe],
})
export class UserAuditTrialModule {}

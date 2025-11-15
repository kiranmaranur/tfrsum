import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { userReportRoutes } from './lib.routes';
import { UserReportComponent } from './components/user-report/user-report.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '@shared';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromUserReport from './+state/user-report.reducer';
import { UserReportEffects } from './+state/user-report.effects';
import { UserWiseSolidReportComponent } from './components/user-wise-solid-report/user-wise-solid-report.component';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    SharedModule,
    RouterModule.forChild(userReportRoutes),
    StoreModule.forFeature(
      fromUserReport.USER_REPORT_FEATURE_KEY,
      fromUserReport.userReportReducer
    ),
    EffectsModule.forFeature([UserReportEffects]),
  ],
  declarations: [UserReportComponent, UserWiseSolidReportComponent],
})
export class UserReportModule {}

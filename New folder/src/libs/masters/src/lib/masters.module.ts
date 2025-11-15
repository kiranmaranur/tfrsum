import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { mastersRoutes } from './lib.routes';
import { DepartmentMasterComponent } from './components/department-master/department-master.component';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromMasters from './+state/masters.reducer';
import { MastersEffects } from './+state/masters.effects';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '@shared';
import { DeptAuditTrailComponent } from './components/dept-audit-trail/dept-audit-trail.component';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    SharedModule,
    RouterModule.forChild(mastersRoutes),
    StoreModule.forFeature(
      fromMasters.MASTERS_FEATURE_KEY,
      fromMasters.mastersReducer
    ),
    EffectsModule.forFeature([MastersEffects]),
  ],
  declarations: [DepartmentMasterComponent, DeptAuditTrailComponent],
  providers: [DatePipe],
})
export class MastersModule {}

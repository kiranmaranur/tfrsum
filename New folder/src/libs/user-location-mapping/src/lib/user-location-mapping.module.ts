import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { userLocationMappingRoutes } from './lib.routes';
//import { UserLocationMappingComponent } from './container/user-location-mapping.component';
import { SharedModule } from '@shared';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UserLoactionMappingComponent } from './container/user-location-mapping.component';
import { EditUserRoleLocationMappingComponent } from './component/edit-user-role-location-mapping/edit-user-role-location-mapping.component';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { UserRoleLocationMappingEffects } from './+state/user-role-location-mapping.effects';
import * as userLocation from './+state/user-role-location-mapping.reducer';
import { UserRoleLocationMappingTableComponent } from './component/user-role-location-mapping-table/user-role-location-mapping-table.component';
import { AuditTrailComponent } from './component/audit-trail/audit-trail.component';
import { UserRoleAwaitingauditComponent } from './component/user-role-awaitingaudit/user-role-awaitingaudit.component';
import { CheckerRemarksComponent } from './component/checkerRemarks/checkerRemarks.component';

@NgModule({
  imports: [
    CommonModule,
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    StoreModule.forFeature(
      userLocation.USER_ROLE_LOCATION_MAPPING_FEATURE_KEY,
      userLocation.userRoleLocationMappingReducer
    ),
    EffectsModule.forFeature([UserRoleLocationMappingEffects]),
    RouterModule.forChild(userLocationMappingRoutes),
  ],
  declarations: [
    UserLoactionMappingComponent,
    EditUserRoleLocationMappingComponent,
    UserRoleLocationMappingTableComponent,
    AuditTrailComponent,
    UserRoleAwaitingauditComponent,
    CheckerRemarksComponent,
  ],
})
export class UserLocationMappingModule {}

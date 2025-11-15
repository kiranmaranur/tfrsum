import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromRole from './+state/role.reducer';
import * as userList from './+state/user-list.reducer';

import { RoleEffects } from './+state/role.effects';
import { UserListEffects } from './+state/user-list.effects';


import { RoleComponent } from './components/role/role/role.component';
import { RouterModule } from '@angular/router';
import { rolesRoutes } from './lib.routes';
import { SharedModule } from '@shared';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromRole.ROLE_FEATURE_KEY, fromRole.roleReducer),
    StoreModule.forFeature(userList.USERLIST_FEATURE_KEY, userList.userListReducer),
    EffectsModule.forFeature([RoleEffects]),
    EffectsModule.forFeature([UserListEffects]),
    RouterModule.forChild(rolesRoutes),
    SharedModule,
    FormsModule,
    ReactiveFormsModule
  ],
  declarations: [
    RoleComponent
  ],
  providers:[
    DatePipe
  ]
})
export class RolesModule {}

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { usersRoutes } from './lib.routes';
import { UsersComponent } from './container/users/users.component';
import { SharedModule } from '@shared';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromUsers from './+state/users.reducer';
import { UsersEffects } from './+state/users.effects';
import { UsersTableComponent } from './components/users-table/users-table.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AddEditUserComponent } from './components/add-edit-user/add-edit-user.component';
import { InputMaskModule } from '@ngneat/input-mask';


@NgModule({
  imports: [
    CommonModule,
    SharedModule,
    FormsModule,
    InputMaskModule,
    ReactiveFormsModule,
    RouterModule.forChild(usersRoutes),
    StoreModule.forFeature(fromUsers.USERS_FEATURE_KEY, fromUsers.usersReducer),
    EffectsModule.forFeature([UsersEffects]),
  ],
  declarations: [UsersComponent, UsersTableComponent, AddEditUserComponent,],
})
export class UsersModule {}

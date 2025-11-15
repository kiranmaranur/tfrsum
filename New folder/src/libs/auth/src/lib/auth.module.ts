import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { authRoutes } from './lib.routes';
import { LoginComponent } from './login/login.component';
import { SharedModule } from '@shared';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromAuth from './+state/auth.reducer';
import { AuthEffects } from './+state/auth.effects';
import { UpdatePassComponent } from './component/update-password/update-pass.component';

@NgModule({
  imports: [
    CommonModule,
    SharedModule,
    RouterModule.forChild(authRoutes),
    StoreModule.forFeature(fromAuth.AUTH_FEATURE_KEY, fromAuth.authReducer),
    EffectsModule.forFeature([AuthEffects]),
    FormsModule,
    ReactiveFormsModule,
  ],
  declarations: [
    LoginComponent,
    UpdatePassComponent

  ],
})
export class AuthModule {}

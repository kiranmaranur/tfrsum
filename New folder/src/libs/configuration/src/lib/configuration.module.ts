import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { configurationRoutes } from './lib.routes';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromConfiguration from './+state/configuration.reducer';
import { ConfigurationEffects } from './+state/configuration.effects';
import { ConfigurationComponent } from './components/configuration/configuration.component';
import { SharedModule } from '@shared';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AppMfaConfigComponent } from './components/app-mfa-config/app-mfa-config.component';

@NgModule({
  imports: [
    CommonModule,
    SharedModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule.forChild(configurationRoutes),
    StoreModule.forFeature(
      fromConfiguration.CONFIGURATION_FEATURE_KEY,
      fromConfiguration.configurationReducer
    ),
    EffectsModule.forFeature([ConfigurationEffects]),
  ],
  declarations: [ConfigurationComponent, AppMfaConfigComponent],
  exports: [AppMfaConfigComponent],
})
export class ConfigurationModule {}

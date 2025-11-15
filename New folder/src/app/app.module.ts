import { APP_INITIALIZER, isDevMode, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterLink, RouterModule } from '@angular/router';
import { AppComponent } from './app.component';
import { appRoutes } from './app.routes';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { LoaderService, SharedModule,  } from '@shared';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import {
  HTTP_INTERCEPTORS,
  HttpClientModule,
  provideHttpClient,
} from '@angular/common/http';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import {
  AuthFeature,
  clearStateMetaReducer,
  DecryptionInterceptor,
  EncryptionInterceptor,
  errorHandlingInterceptor,
} from '@auth';
import { LayoutComponent } from './layout/layout.component';
import { antIcons } from 'src/libs/shared/src/lib/ngZorroConfig';
import { UserProfileComponent } from './layout/user-profile/user-profile.component';
import { UpdateRoleComponent } from './layout/update-role/update-role.component';
import { ProfileInformationComponent } from './layout/profile-information/profile-information.component';
import { InputMaskModule } from '@ngneat/input-mask';
import { Idle, NgIdleModule } from '@ng-idle/core';
import { SCurrencyPipe } from '@shared';
import { UpdatePasswordComponent } from './layout/update-password/update-password.component';
import { ConfigService } from 'src/libs/auth/src/lib/services/configSetting/config.service';

export function initApp(appConfig: ConfigService) {
  return () => appConfig.loadConfig();
}

@NgModule({
  declarations: [
    AppComponent,
    LayoutComponent,
    UpdatePasswordComponent,
    UserProfileComponent,
    UpdateRoleComponent,
    ProfileInformationComponent,
  ],
  imports: [
    BrowserModule,
    RouterLink,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    NzIconModule.forChild(antIcons),
    RouterModule.forRoot(appRoutes),
    BrowserAnimationsModule,
    HttpClientModule,
    InputMaskModule,
    EffectsModule.forRoot([]),
    StoreModule.forRoot(
      {},
      {
        metaReducers: [clearStateMetaReducer],
        runtimeChecks: {
          strictActionImmutability: true,
          strictStateImmutability: true,
        },
      }
    ),
    StoreDevtoolsModule.instrument({ logOnly: !isDevMode() }),
    StoreRouterConnectingModule.forRoot(),
    StoreModule.forFeature(
      AuthFeature.AUTH_FEATURE_KEY,
      AuthFeature.authReducer
    ),
    NgIdleModule.forRoot()
  ],
  providers: [
    ConfigService,
    {
      provide: APP_INITIALIZER,
      useFactory: initApp,
      deps: [ConfigService],
      multi: true
    },
    provideHttpClient(),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: EncryptionInterceptor,
      multi: true,
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: DecryptionInterceptor,
      multi: true,
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: errorHandlingInterceptor,
      multi: true,
    },
    LoaderService,
    Idle,
    SCurrencyPipe
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

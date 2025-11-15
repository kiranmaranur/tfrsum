import { Injectable } from '@angular/core';
import { AuthService, azureLogin } from '@auth';
import { Store } from '@ngrx/store';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { ConfigService } from '../configSetting/config.service';
import { PublicClientApplication } from '@azure/msal-browser';


@Injectable({
  providedIn: 'root'
})
export class SamlService {
  private pca: PublicClientApplication;
  isIE =
    window.navigator.userAgent.indexOf('MSIE ') > -1 ||
    window.navigator.userAgent.indexOf('Trident/') > -1;
  email = '';

  constructor(
    private _authService: AuthService,
    private _store: Store,
    private _notification: NzNotificationService,
    private configService: ConfigService,
  ) {
    if (typeof window !== 'undefined' && typeof window.crypto === 'undefined') {
      console.error('Crypto API is not available.');
    }
    this.pca = new PublicClientApplication({
      auth: {
        clientId: this.configService.get('clientId') || '',
        redirectUri: this.configService.get('redirectUri') || '',
        authority:
          'https://login.microsoftonline.com/' + this.configService.get('tenantId'),
      },
      cache: {
        storeAuthStateInCookie: this.isIE,
      },
    });
  }

  async login() {
    const request = {
      scopes: ['user.read'],
      prompt: 'select_account',
    };

    try {
      await this.pca.initialize();
      const response = await this.pca.loginPopup(request);
      this.email = response?.account?.username || '';
      this.loginWithAzure();
    } catch (error:any) {
      this._notification.remove();
      this._notification.warning('Warning', error.message.split(':')[1]?.trim() as any);
    }
  }

  loginWithAzure() {
    const data = {
      email: this.email,
      appName: 'TFRS',
    };
    this._store.dispatch(azureLogin({ loginData: data }));
  }
}
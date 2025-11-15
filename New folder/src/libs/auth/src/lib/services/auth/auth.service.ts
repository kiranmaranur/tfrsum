import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../api/api.service';
import { Md5 } from 'md5-typescript';
import { profileInfoPayload,  } from '../../+state/auth.models';
import { DEFAULT_INTERRUPTSOURCES, Idle } from '@ng-idle/core';
import { ConfigService } from '../configSetting/config.service';
import { EncryptionService } from '@auth';
import * as forge from 'node-forge';

interface UploadPayload {
  name: string | null;
  messageType: string | null;
  action: string;
  transactionType: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor(private apiService: ApiService, private _idle: Idle,private appConfig: ConfigService,private encryptService: EncryptionService,) {}

  validateLogin(data: any = {}): Observable<Response> {
    let password = '';
    if (this.appConfig.get('isLdapServiceCall') === 'Y') {
      const encryptedResult = this.encryptService.encrypt(data['password']);
      password = encryptedResult.requestBody; 
    } else {
      password = Md5.init(data['password']);
    }
      const encryptedData = {
        data: {
          ...data,
          password:password
        },
      };

    return this.apiService.post<Response, any>('validateLogin', encryptedData);
  }

  validateLoginOtp(data: any = {}): Observable<Response> {
    const encryptedData = {
      ...data,
    };

    return this.apiService.post<Response, any>('validateLoginOtp', encryptedData);
  }

  resendLoginOtp(data: any = {}): Observable<Response> {
    const encryptedData = {
      ...data,
    };

    return this.apiService.post<Response, any>('resendLoginOtp', encryptedData);
  }

  loginAzure(data: any = {}): Observable<Response> {
    const encryptedData = {
      data: data,
    };

    return this.apiService.post<Response, any>('isLoginOnSAML', encryptedData);
  }

  changePasswordByUser(data: any = {}): Observable<Response> {
    const encryptedData = {
       ...data,
    };
    return this.apiService.post<Response, any>(
      'changePasswordByUser',
      encryptedData
    );
  }

  switchUserRole(
    data: any = {},
    currentRole: string | null
  ): Observable<Response> {
    const encryptedData = {
      data: data,
      userInfo: {
        currentRole: currentRole,
      },
    };

    return this.apiService.post<Response, any>('switchUserRole', encryptedData);
  }

  logout(): Observable<Response> {
    const encryptedData = {
      data: {
        action: 'logout',
      },
    };
    return this.apiService.post<Response, any>('logout', encryptedData);
  }

  profileInfoService(data: profileInfoPayload): Observable<Response> {
    const encryptedData = {
       ...data,
    };
    return this.apiService.post<Response, any>(
      'updateMobileNoByUser',
      encryptedData
    );
  }

  updateMyLastAccessTime(): Observable<Response> {
    const encryptedData = {
        action: 'updateMyLastAccessTime',
    };
    return this.apiService.post<Response, any>(
      'updateMyLastAccessTime',
      encryptedData
    );
  }

  configureSessionTimeOut(sessionTimeOut: string) {
    const totalTime = Number(sessionTimeOut) * 60;
    //below two lines added to for sessiontimeout if it is less than 2 minutes
    // const idleTime = Math.max(totalTime - 120, 60);
    // this._idle.setIdle(idleTime);
    this._idle.setIdle(totalTime - 120);
    this._idle.setTimeout(120);
    this._idle.setInterrupts(DEFAULT_INTERRUPTSOURCES);
    const randomString = forge.random.getBytesSync(5);
    this._idle.setIdleName(randomString);
    this._idle.watch();
  }

  stopIdleMonitoring() {
    this._idle.stop();
  }

  getFormattedDate(): string {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const monthName = now
      .toLocaleString('default', { month: 'long' })
      .toLowerCase(); // e.g., april
    const year = now.getFullYear();

    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    const formattedHours = String(hours).padStart(2, '0');
    return `${day}_${monthName}_${year}_${formattedHours}_${minutes}_${seconds}_${ampm}`;
  }

}

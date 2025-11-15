import { Injectable } from '@angular/core';
import { ApiService } from '@auth';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ConfigurationService {

  constructor(private apiService: ApiService) { }

  GetConstantsConfigList(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('getConstantsConfigList',payload);
  }

  UpdateConstantsConfig(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('updateConstantsConfig',payload);
  }

  GetUserDetailsHistoryAuditMaker(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('getUserDetailsHistoryAuditMaker',payload);
  }

  getTwoFactorAuthDetails(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('getTwoFactorAuthDetails',payload);
  }

  getAllMfaConfigAudit(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('getAllMfaConfigAudit',payload);
  }

  updateAuthDetails(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('updateAuthDetails',payload);
  }
}

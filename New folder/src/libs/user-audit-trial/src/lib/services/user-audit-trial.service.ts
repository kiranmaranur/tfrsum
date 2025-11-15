import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@auth';

@Injectable({
  providedIn: 'root'
})
export class UserAuditTrialService {

   constructor(private apiService: ApiService) { }


    GetUserDetailListWithinDateRange(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('getUserDetailListWithinDateRange',payload);
  }

  GetUserActivityDetailsWithinDateRange(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('getUserActivityDetailsWithinDateRange',payload);
  }

    FindAllUserIdList(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('findAllUserIdList',payload);
  }

  GetUserRoleReport(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('getUserRoleReport',payload);
  }
  GetReportTypeActivityDetails(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('getReportTypeActivityDetails',payload);
  }

  getUserRoleLocationAudit(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('getUserRoleLocationAudit',payload);
  }


}

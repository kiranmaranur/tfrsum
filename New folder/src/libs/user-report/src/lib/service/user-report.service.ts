import { Injectable } from '@angular/core';
import { ApiService } from '@auth';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserReportService {

  constructor(private apiService: ApiService) { }
  FindAllUserIdList(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('findAllUserIdList',payload);
  }

  GetUserRoleReport(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('getUserRoleReport',payload);
  }
  GetReportTypeActivityDetails(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('getReportTypeActivityDetails',payload);
  }
  GetUserwiseSolIdReport(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('getUserDetailsReportBySolId',payload);
  }
}

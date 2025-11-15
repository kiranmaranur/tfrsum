import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@auth';

@Injectable({
  providedIn: 'root'
})
export class MasterService {

      constructor(private apiService: ApiService) { }


  GetDeptMasterList(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('getDeptMasterList',payload);
  }

   GetCheckerPendingList(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('getCheckerPendingList',payload);
  }

   AddUpdateDept(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('addUpdateDept',payload);
  }

   GetDeptListMstOnUpdate(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('getDeptListMstOnUpdate',payload);
  }

  GetDeptHistoryAudit(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('getDeptHistoryAudit',payload);
  }

  GetDeptListHistOnUpdate(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('getDeptListHistOnUpdate',payload);
  }

  ApproveRejectDept(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('approveRejectDept',payload);
  }
}

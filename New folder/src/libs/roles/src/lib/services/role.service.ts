import { Injectable } from '@angular/core';
import { ApiService } from '@auth';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RoleService {

    constructor(private apiService: ApiService) { }

  GetAllRoles(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('getAllRoles',payload);
  }

  // GetAllRoles(): Observable<Response> {
  //   return this.apiService.post<Response,any>('getAllRoles');
  // }

  GetUsersByRoleId(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('getUsersByRoleId',payload);
  }
   GetAllUsers(): Observable<Response> {
    const payload :any = {

    }
    return this.apiService.post<Response,any>('getAllUsers',payload);
  }

  GetActionPendingUserRolesList(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('getActionPendingUserRolesList',payload);
  }

   GetUserRolesHistoryAuditForChecker(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('getUserRolesHistoryAuditForChecker',payload);
  }

  GetUserRolesHistoryAudit(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('getUserRolesHistoryAudit',payload);
  }

  UpdateRoleToUsers(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('updateRoleToUsers',payload);
  }
}

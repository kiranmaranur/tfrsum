import { Injectable } from '@angular/core';
import { SavePayload, UserMappingPayload } from '@tz_um/user-location-mapping';
import { Observable } from 'rxjs';
import { ApiService } from '@auth';

@Injectable({
  providedIn: 'root'
})
export class UserRoleLocationMappingService {
  private apiUrl = 'TZ_Plus_BackEnd_Admin/';

  constructor(private apiService: ApiService) {}

  getUserDetailsForMapping(payload: UserMappingPayload): Observable<Response> {
    return this.apiService.post<Response, UserMappingPayload>(
      'getUserDetailsForMapping',
      payload,
    );
  }

  updateMappingDetails(payload: SavePayload): Observable<Response> {
    return this.apiService.post<Response, SavePayload>(
       'updateMappingDetails',
      payload,
    );
  }
  getUserRoleLocationAudit(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('getUserRoleLocationAudit',payload);
  }

  getAllPendingUserRoleLocationAudit(payload:any): Observable<Response> {
    return this.apiService.post<Response,any>('getAllPendingUserRoleLocationAudit',payload);
  }


}

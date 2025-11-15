import { Injectable } from '@angular/core';
import { ApiService } from '@auth';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UsersService {

  getAllUsers(payload: any = {}): Observable<Response> {
    
    return this.apiService.post<Response, any>(
      'getAllUsers',
      payload
    );
  }

  getActionPendingUserDetailsList(payload: any = {}): Observable<Response> {
    
    return this.apiService.post<Response, any>(
      'getActionPendingUserDetailsList',
      payload
    );
  }

  getUserDetailsHistoryAudit(payload: any = {}): Observable<Response> {
    return this.apiService.post<Response, any>(
      'getUserDetailsHistoryAudit',
      payload
    );
  }
  getMakerActionPendingList(payload: any = {}): Observable<Response> {
    return this.apiService.post<Response, any>(
      'getMakerActionPendingList',
      payload
    );
  }

  getUserDetailsHistoryAuditMaker(payload: any = {}): Observable<Response> {
    return this.apiService.post<Response, any>(
      'getUserDetailsHistoryAuditMaker',
      payload
    );
  }
 CreateUser(payload: any = {}): Observable<Response> {
    return this.apiService.post<Response, any>(
      'createUser',
      payload
    );
  }

   GetDeptMasterList(payload: any = {}): Observable<Response> {
    return this.apiService.post<Response, any>(
      'getDeptMasterList',
      payload
    );
  }

    GetAllUploadedFile(payload: any = {}): Observable<Response> {
    return this.apiService.post<Response, any>(
      'getAllUploadedFile',
      payload
    );
  }
  
  DownloadProcessedFile(payload: any = {}): Observable<Response> {
    return this.apiService.post<Response, any>(
      'downloadProcessedFile',
      payload
    );
  }

   BlockUsers(payload: any = {}): Observable<Response> {
    return this.apiService.post<Response, any>(
      'blockUsers',
      payload
    );
  }

  UnBlockUsers(payload: any = {}): Observable<Response> {
    return this.apiService.post<Response, any>(
      'unBlockUsers',
      payload
    );
  }

   UnLockUsers(payload: any = {}): Observable<Response> {
    return this.apiService.post<Response, any>(
      'unLockUsers',
      payload
    );
  }

    DownloadExcelToCreateUsers(payload: any = {}): Observable<Response> {
    return this.apiService.post<Response, any>(
      'downloadExcelToCreateUsers',
      payload
    );
  }

  CreateUserByExcel(data:any,selectedFilesList: File[]) {
    const formData = new FormData();
    if (selectedFilesList != undefined && selectedFilesList.length > 0) {
      for (let i = 0; i < selectedFilesList.length; i++) {
        formData.append('fileData', selectedFilesList[i]);
      }
    } else {
      formData.append('fileData', '');
    }
    return this.apiService.postNewFormData<Response, FormData, any>(
      'createUserByExcel',
      formData,
      data,
      
    );
  }

  GetUserDetails(payload: any = {}): Observable<Response> {
    return this.apiService.post<Response, any>(
      'getUserDetails',
      payload
    );
  }

  CheckerActionForUserDetails(payload: any = {}): Observable<Response> {
    return this.apiService.post<Response, any>(
      'checkerActionForUserDetails',
      payload
    );
  }

  constructor(private apiService: ApiService) { }
}

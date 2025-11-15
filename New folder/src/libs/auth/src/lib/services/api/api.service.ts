import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Injectable,  inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ConfigService } from '../configSetting/config.service';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private readonly http = inject(HttpClient);
   headers: HttpHeaders;

  get<T>(url: string, params: HttpParams = new HttpParams()): Observable<T> {
    return this.http.get<T>(this.appConfig.get('apiBaseUrl')+url, {
      headers: this.headers,
      params,
    });
  }

  post<T, D>(url: string, data?: D,  skipEncrytion = false): Observable<T> {
    const headers = this.headers;
    // console.log(this.appConfig.get('apiBaseUrl')+url)
    return this.http.post<T>(this.appConfig.get('apiBaseUrl')+url, data, {headers});
  }

  postLogin<T, S, D>(url: string, userId : string, data?: D): Observable<T> {
     const headers = new HttpHeaders({
      'X-APPToken': userId
     })
    return this.http.post<T>(this.appConfig.get('apiBaseUrl')+url, data, {headers});
  }

  put<T, D>(url: string, data: D): Observable<T> {
    return this.http.put<T>(this.appConfig.get('apiBaseUrl')+url, JSON.stringify(data), {
      headers: this.headers,
    });
  }

  delete<T, D>(url: string, data?: D): Observable<T> {
    const options = {
      headers: this.headers,
      body: data };
    return this.http.delete<T>(this.appConfig.get('apiBaseUrl')+url, options);
  }
  postFormData<T, D>(url: string, data?: D): Observable<T> {
    const headers = new HttpHeaders({
      'Accept': '*/*',
    });
    return this.http.post<T>(this.appConfig.get('apiBaseUrl')+url, data, { headers: headers });
  }

  postNewFormData<T, D, S>(url: string, data?: D,  additionalData? :S,): Observable<T> {
    const headers = new HttpHeaders({
      'Accept': '*/*',
    });
    const dataObj = {
      formData : data,
      requestdata : additionalData
    }
    return this.http.post<T>(this.appConfig.get('apiBaseUrl')+url, dataObj, { headers: headers });
  }

  constructor( private appConfig: ConfigService) {
    this.headers = new HttpHeaders({
      'Content-Type': 'application/json' , // default content type
        'Accept': 'application/json',
    });
  }
}

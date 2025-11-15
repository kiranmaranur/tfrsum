import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpHandler,
  HttpRequest,
  HttpEvent,
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { EncryptionService } from '../../services/encryption/encryption.service';

@Injectable()
export class EncryptionInterceptor implements HttpInterceptor {

  constructor(private encryptService: EncryptionService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if(req.body instanceof FormData){
      return next.handle(req.clone({
        body: this.encryptService.encryptFormDataRequest(req.body),
        }));
    }
    else if(req.body.formData instanceof FormData){
      return next.handle(req.clone({
        body: this.encryptService.encryptFormDataRequest(req.body),
        }));
    }
    else{
      return next.handle(req.clone({
        body: this.encryptService.encryptApiRequest(req.body),
        }));
    }

  }
}

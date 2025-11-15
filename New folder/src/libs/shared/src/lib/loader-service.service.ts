import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LoaderService {
  private isLoading = new BehaviorSubject<boolean>(true);
  globalLoading$ = this.isLoading.asObservable();
  show() {
    this.isLoading.next(false);
  }
  hide() {
    this.isLoading.next(true);
  }
}

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ConfigService {
 private config: any;

  constructor(private http: HttpClient) {}

  loadConfig(): Promise<void> {
    return fetch('assets/data/configSetting.json')
      .then((res) => res.json())
      .then((jsonData) => {
        this.config = jsonData;
      });
  }

   private loadStyle(href: string): void {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }

  get(key: string): any {
    return this.config ? this.config?.[key] : null;
  }
}

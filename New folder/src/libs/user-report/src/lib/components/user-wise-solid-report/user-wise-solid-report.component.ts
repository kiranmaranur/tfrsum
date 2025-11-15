import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { UserReportService } from '../../service/user-report.service';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { userWiseSolIdReportList } from '@tz_um/user-report';

@Component({
  selector: 'lib-user-wise-solid-report',
  standalone: false,
  templateUrl: './user-wise-solid-report.component.html',
  styleUrl: './user-wise-solid-report.component.less',
})
export class UserWiseSolidReportComponent {
  solIdForm!: FormGroup;
  hasInput = false;
  searchClicked = false;
  userDetailsBySolIdList: any[] = [];
  isTango = process.env['TZ_UM_TANGO']

   public userActivityColumns = [
    {
      title: this.isTango === 'apple' ? 'DOMAIN ID' : 'USER ID',
      compare: (a: userWiseSolIdReportList, b: userWiseSolIdReportList) =>
        (a.userId || '').localeCompare(b.userId || ''),
      priority: false,
      width: '100px',
    },
    {
      title: 'USER NAME',
      compare: (a: userWiseSolIdReportList, b: userWiseSolIdReportList) =>
        (a.userName || '').localeCompare(b.userName || ''),
      priority: false,
      width: '150px',
    },
    {
      title: 'ROLE NAME',
      compare: (a: userWiseSolIdReportList, b: userWiseSolIdReportList) =>
       (a.roleName || '').localeCompare(b.roleName || ''),
      priority: false,
      width: '200px',
    },
    {
      title: 'SOL LOCATION',
      compare: (a: userWiseSolIdReportList, b: userWiseSolIdReportList) =>
        (a.branchName || '').localeCompare(b.branchName || ''),
      priority: false,
      width: '300px',
    },
    {
      title: 'SOL ID',
      compare: (a: userWiseSolIdReportList, b: userWiseSolIdReportList) =>
        (a.solId || '').localeCompare(b.solId || ''),
      priority: false,
      width: '100px',
    },
    {
      title: 'STATUS',
      compare: (a: userWiseSolIdReportList, b: userWiseSolIdReportList) =>
        (a.status || '').localeCompare(b.status || ''),
      priority: false,
      width: '100px',
    },
    
  ];

searchForm(): void {
    if (this.solIdForm.valid) {
      this.searchClicked = true;
       const payload = {
      solId: this.solIdForm.value.solId,
    };
    this.userReportService.GetUserwiseSolIdReport(payload).subscribe((res:any) => {
      if(res.responseStatus.status === 'success'){
        this.userDetailsBySolIdList = res.data.data.userDetails
      }else{
        this.nofiticationService.remove();
        this.nofiticationService.info('Information',res.responseStatus.message)
            this.userDetailsBySolIdList = [];
      }
    })
    } else {
      Object.values(this.solIdForm.controls).forEach((control) => {
        if (control.invalid) {
          control.markAsDirty();
          control.updateValueAndValidity({ onlySelf: true });
        }
      });
    }
  }

   onUserInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    let value = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const control = this.solIdForm.get('solId');

    this.hasInput = value.length > 0;

    if (control) {
      control.setValue(value, { emitEvent: false });

      control.updateValueAndValidity();
    }
  }
   cancel() {
    this.solIdForm.reset();
    this.hasInput = false;
    this.searchClicked = false;
    this.userDetailsBySolIdList = [];
  }

   DownloadCSV(): void {
    if (!this.userDetailsBySolIdList || this.userDetailsBySolIdList.length === 0) {
      this.nofiticationService.remove();
      this.nofiticationService.info('Information', 'No record found.');
      return;
    }
  
    const csvData = this.userDetailsBySolIdList.map((item: any, index: number) => ({
      'SR NO': '' + (index + 1),
      [this.isTango === 'apple' ? 'DOMAIN ID' : 'USER ID']: item.userId || '',
      'USER NAME': item.userName || '',
      'ROLE NAME': item.roleName || '',
      'SOL LOCATION': item.branchName || '',
      'SOL ID': item.solId ? `="${item.solId}"` : '',
      'STATUS': item.status || '',

    }));
  
    const headers = Object.keys(csvData[0]).join(',');
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      encodeURIComponent(
        headers +
          '\n' +
          csvData.map((row) => Object.values(row).join(',')).join('\n')
      );
  
    const today = new Date();
    const datePart = today
      .toLocaleDateString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      })
      .replace(/\//g, '-');
  
    const timePart = today
      .toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
      .replace(/:/g, '-');
  
    const filename = `UserWiseSolIdReport_${datePart}_${timePart}.csv`;
  
    const link = document.createElement('a');
    link.setAttribute('href', csvContent);
    link.setAttribute('download', filename);
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
  constructor(private userReportService: UserReportService,private nofiticationService:NzNotificationService){
     this.solIdForm = new FormGroup({
      solId: new FormControl('', [Validators.required]),
    });
  }
}

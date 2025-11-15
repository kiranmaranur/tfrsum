import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { selectUserData, selectUserRole } from '@auth';
import { Store } from '@ngrx/store';
import { NzNotificationService } from 'ng-zorro-antd/notification';

@Component({
  selector: 'app-update-role',
  standalone: false,
  templateUrl: './update-role.component.html',
  styleUrl: './update-role.component.less',
})
export class UpdateRoleComponent implements OnInit {
  changeRole!: FormGroup;
  rolesList:string[] = [];
  currentRole = ''

  ngOnInit(): void {
      this._store.select(selectUserData).subscribe((userData)=>{
        this.rolesList = userData?.userRoles.split(',') || [];
      })
      this._store.select(selectUserRole).subscribe((uRole)=>{
            this.currentRole = uRole || ''
          })

      this.changeRole = new FormGroup({
        newRole: new FormControl('')
      })

      this.changeRole.patchValue({
        newRole: this.currentRole
      })
  }

  constructor(private _store: Store, private _notification: NzNotificationService){}
}

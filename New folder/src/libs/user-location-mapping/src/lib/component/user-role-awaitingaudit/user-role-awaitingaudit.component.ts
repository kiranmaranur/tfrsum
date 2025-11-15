import { Component, Input } from '@angular/core';

@Component({
  selector: 'lib-user-role-awaitingaudit',
  standalone: false,
  templateUrl: './user-role-awaitingaudit.component.html',
  styleUrl: './user-role-awaitingaudit.component.less',
})
export class UserRoleAwaitingauditComponent {
  @Input() auditData: any;

}

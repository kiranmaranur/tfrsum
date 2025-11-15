import { Component, Input } from '@angular/core';
import { UserDeptMstHistList } from '@tz_um/masters';

@Component({
  selector: 'lib-dept-audit-trail',
  standalone: false,
  templateUrl: './dept-audit-trail.component.html',
  styleUrl: './dept-audit-trail.component.less',
})
export class DeptAuditTrailComponent {
    @Input() userDeptMstHistList :UserDeptMstHistList[] =[];

}

import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'lib-checker-remarks',
  standalone: false,
  templateUrl: './checkerRemarks.component.html',
  styleUrl: './checkerRemarks.component.less',
})
export class CheckerRemarksComponent {

  remarks=''
  commentFrm!: FormGroup;

  constructor() {
    this.commentFrm = new FormGroup({
      custRemark: new FormControl('', [Validators.required,Validators.minLength(5)])
    })
  }
}

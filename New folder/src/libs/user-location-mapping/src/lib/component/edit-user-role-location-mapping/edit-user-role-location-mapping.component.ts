import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AbstractControl, AbstractControlOptions, FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { MappingDataList, selectSoleLocation } from '@tz_um/user-location-mapping';
import { Observable } from 'rxjs';

@Component({
  selector: 'lib-edit-user-role-location-mapping',
  standalone: false,
  templateUrl: './edit-user-role-location-mapping.component.html',
  styleUrl: './edit-user-role-location-mapping.component.less',
})
export class EditUserRoleLocationMappingComponent {
  solLocation$: Observable<string[] | undefined> 
frmEditUserMapping: FormGroup;
@Input() mappingDataListItem: MappingDataList | null = null;
@Input() status: string = '';
isEditModeOpenCheckerForm = false;
@Output() formSubmitted = new EventEmitter<MappingDataList>();


ngOnInit(): void {
  if (this.mappingDataListItem) {
    const isRoleEnabled = ['CAT-B-MAKER', 'BRANCH-MAKER','BRANCH-CHECKER','CAT-B-CHECKER','BRANCH','CAT-B'].includes(
      this.mappingDataListItem.roleName,
    );
    if (isRoleEnabled) {
      this.frmEditUserMapping.get('location')?.enable({ onlySelf: true });
    } else {
      this.frmEditUserMapping.get('location')?.disable({ onlySelf: true });
    }
  }
  if (this.status === 'pending') {
    this.frmEditUserMapping.get('checkerAction')?.setValidators([Validators.required]);
    this.frmEditUserMapping.get('checkerRemarks')?.setValidators([Validators.required, Validators.minLength(5)]);
    this.frmEditUserMapping.get('location')?.disable({ onlySelf: true });
    this.frmEditUserMapping.get('otherlocations')?.disable({ onlySelf: true });
  } else {
    this.frmEditUserMapping.get('checkerAction')?.clearValidators();
    this.frmEditUserMapping.get('checkerRemarks')?.clearValidators();
  }
  this.frmEditUserMapping.get('checkerAction')?.updateValueAndValidity();
  this.frmEditUserMapping.get('checkerRemarks')?.updateValueAndValidity();
  
}

locationNotInOtherLocationsValidator(): ValidatorFn {
  return (formGroup: AbstractControl): { [key: string]: any } | null => {
    const locationControl = formGroup.get('location');
    const otherLocationsControl = formGroup.get('otherlocations');
    if (!locationControl || !otherLocationsControl) {
      return null;
    }
    const location = locationControl.value;
    const otherLocations = otherLocationsControl.value || [];
    if (location && otherLocations.includes(location)) {
      return { locationInOtherLocations: true };
    }
    return null;
  };
}

getFormGroupOptions(): AbstractControlOptions {
  return {
    validators: this.locationNotInOtherLocationsValidator(),
  };
}
submitForm(): void {
  // if (this.frmEditUserMapping.invalid) {
  //   Object.values(this.frmEditUserMapping.controls).forEach(control => {
  //     control.markAsDirty();
  //     control.updateValueAndValidity();
  //   });
  //   return;
  // }

  // const baseSolLocation: string = this.frmEditUserMapping.value.location;
  // const baseSolId = baseSolLocation?.split('-')[0] || '';
  // const otherLocations: string[] = this.frmEditUserMapping.value.otherlocations || [];

  // const updatedMapping = {
  //   ...this.mappingDataListItem!,
  //   baseSolId: baseSolId,
  //   baseSolLocation: baseSolLocation,
  //   otherSolLocation: otherLocations.join(','),
  //   checkerAction: this.status === 'pending' ? this.frmEditUserMapping.value.checkerAction : '',
  //   checkerRemarks: this.status === 'pending' ? this.frmEditUserMapping.value.checkerRemarks : ''
  // };

  // this.formSubmitted.emit(updatedMapping);
}

constructor(private store: Store) {
  this.frmEditUserMapping = new FormGroup(
    {
      location: new FormControl('', [Validators.required]),
      otherlocations: new FormControl([]),
      checkerAction:new FormControl(''),
      checkerRemarks:new FormControl(''),
    },
    this.getFormGroupOptions(),
  );
  this.solLocation$= this.store.select(selectSoleLocation);

}
}

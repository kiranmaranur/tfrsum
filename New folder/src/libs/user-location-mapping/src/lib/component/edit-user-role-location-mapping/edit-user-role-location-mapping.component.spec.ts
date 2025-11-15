import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EditUserRoleLocationMappingComponent } from './edit-user-role-location-mapping.component';

describe('EditUserRoleLocationMappingComponent', () => {
  let component: EditUserRoleLocationMappingComponent;
  let fixture: ComponentFixture<EditUserRoleLocationMappingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EditUserRoleLocationMappingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EditUserRoleLocationMappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

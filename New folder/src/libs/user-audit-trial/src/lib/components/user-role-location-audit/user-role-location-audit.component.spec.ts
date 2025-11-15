import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserRoleLocationAuditComponent } from './user-role-location-audit.component';

describe('UserRoleLocationAuditComponent', () => {
  let component: UserRoleLocationAuditComponent;
  let fixture: ComponentFixture<UserRoleLocationAuditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserRoleLocationAuditComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UserRoleLocationAuditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

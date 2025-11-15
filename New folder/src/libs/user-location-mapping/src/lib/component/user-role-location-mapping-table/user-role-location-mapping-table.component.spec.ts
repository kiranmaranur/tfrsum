import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserRoleLocationMappingTableComponent } from './user-role-location-mapping-table.component';

describe('UserRoleLocationMappingTableComponent', () => {
  let component: UserRoleLocationMappingTableComponent;
  let fixture: ComponentFixture<UserRoleLocationMappingTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserRoleLocationMappingTableComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UserRoleLocationMappingTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

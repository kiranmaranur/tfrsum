import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserRoleAwaitingauditComponent } from './user-role-awaitingaudit.component';

describe('UserRoleAwaitingauditComponent', () => {
  let component: UserRoleAwaitingauditComponent;
  let fixture: ComponentFixture<UserRoleAwaitingauditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserRoleAwaitingauditComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UserRoleAwaitingauditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserWiseSolidReportComponent } from './user-wise-solid-report.component';

describe('UserWiseSolidReportComponent', () => {
  let component: UserWiseSolidReportComponent;
  let fixture: ComponentFixture<UserWiseSolidReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserWiseSolidReportComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UserWiseSolidReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

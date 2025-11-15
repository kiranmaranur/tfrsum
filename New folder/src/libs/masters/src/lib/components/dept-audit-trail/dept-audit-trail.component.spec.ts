import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DeptAuditTrailComponent } from './dept-audit-trail.component';

describe('DeptAuditTrailComponent', () => {
  let component: DeptAuditTrailComponent;
  let fixture: ComponentFixture<DeptAuditTrailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DeptAuditTrailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DeptAuditTrailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

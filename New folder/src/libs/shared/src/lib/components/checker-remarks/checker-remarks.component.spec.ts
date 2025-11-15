import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CheckerRemarksComponent } from './checker-remarks.component';

describe('CheckerRemarksComponent', () => {
  let component: CheckerRemarksComponent;
  let fixture: ComponentFixture<CheckerRemarksComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CheckerRemarksComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CheckerRemarksComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

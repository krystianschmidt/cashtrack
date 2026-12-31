import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { FinanceService, toIsoDate } from '../../../services/finance.service';
import { SelectMonthComponent } from './select-month.component';

describe('SelectMonthComponent', () => {
  let component: SelectMonthComponent;
  let fixture: ComponentFixture<SelectMonthComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SelectMonthComponent],
      imports: [IonicModule.forRoot()],
    }).compileComponents();

    fixture = TestBed.createComponent(SelectMonthComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should offer the last two years', () => {
    expect(component.months.length).toBe(24);
    expect(component.months[0]).toBe(toIsoDate(new Date()).slice(0, 7));
    expect([...component.months].sort().reverse()).toEqual(component.months);
  });

  it('should set the month for all pages', () => {
    const select: HTMLElement = fixture.nativeElement.querySelector('ion-select');
    select.dispatchEvent(new CustomEvent('ionChange', { detail: { value: '2026-05' } }));

    expect(TestBed.inject(FinanceService).month$.value).toBe('2026-05');
  });
});

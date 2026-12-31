import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { addMonths, FinanceService, toIsoDate } from '../../../services/finance.service';
import { SelectMonthComponent } from './select-month.component';

describe('SelectMonthComponent', () => {
  const thisMonth = toIsoDate(new Date()).slice(0, 7);
  let fixture: ComponentFixture<SelectMonthComponent>;
  let finance: FinanceService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SelectMonthComponent],
      imports: [IonicModule.forRoot()],
    }).compileComponents();

    fixture = TestBed.createComponent(SelectMonthComponent);
    finance = TestBed.inject(FinanceService);
    fixture.detectChanges();
  });

  function options(): string[] {
    fixture.detectChanges();
    return [...fixture.nativeElement.querySelectorAll('ion-select-option')].map(option => option.value);
  }

  it('should offer the last two years', () => {
    expect(options().length).toBe(24);
    expect(options()[0]).toBe(thisMonth);
    expect(options()[23]).toBe(addMonths(thisMonth, -23));
  });

  it('should also offer the selected month if it is another one', () => {
    finance.month$.next(addMonths(thisMonth, 2));
    expect(options().slice(0, 2)).toEqual([addMonths(thisMonth, 2), thisMonth]);

    finance.month$.next('2020-05');
    expect(options()[24]).toBe('2020-05');
  });

  it('should set the month for all pages', () => {
    const select: HTMLElement = fixture.nativeElement.querySelector('ion-select');
    select.dispatchEvent(new CustomEvent('ionChange', { detail: { value: '2026-05' } }));
    expect(finance.month$.value).toBe('2026-05');

    const [previous, next] = fixture.nativeElement.querySelectorAll('ion-button');
    previous.click();
    previous.click();
    expect(finance.month$.value).toBe('2026-03');
    next.click();
    expect(finance.month$.value).toBe('2026-04');
  });
});

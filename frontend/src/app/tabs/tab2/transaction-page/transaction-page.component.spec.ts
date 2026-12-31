import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { of } from 'rxjs';

import { EXPENSE, REPORT } from '../../../../testing/samples';
import { FinanceService } from '../../../services/finance.service';
import { SharedModule } from '../../../shared/shared.module';
import { TransactionPageComponent } from './transaction-page.component';

describe('TransactionPageComponent', () => {
  const [groceries, salary] = REPORT.categories;
  let component: TransactionPageComponent;
  let fixture: ComponentFixture<TransactionPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TransactionPageComponent],
      imports: [SharedModule, IonicModule.forRoot()],
      providers: [{ provide: FinanceService, useValue: { report$: of(REPORT), transactions$: of([EXPENSE]) } }],
    }).compileComponents();

    fixture = TestBed.createComponent(TransactionPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should show the transactions', () => {
    expect(fixture.nativeElement.textContent).toContain('Weekly shopping');
  });

  it('should find the categories with the highest income and expenses', () => {
    const fuel = { ...groceries, expenses: 60 };
    const report = { ...REPORT, categories: [groceries, fuel, salary] };

    expect(component.biggest('expenses', report)).toBe(fuel);
    expect(component.biggest('income', report)).toBe(salary);
    expect(component.biggest('income', { ...REPORT, categories: [groceries] })).toBeUndefined();
  });

  it('should find the categories over budget', () => {
    const exceeded = { ...groceries, budgetExceeded: true };

    expect(component.overBudget({ ...REPORT, categories: [exceeded, salary] })).toEqual([exceeded]);
  });
});

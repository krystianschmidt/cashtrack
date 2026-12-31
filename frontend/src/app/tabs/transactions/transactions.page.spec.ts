import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject, of } from 'rxjs';

import { EXPENSE, INCOME, REPORT } from '../../../testing/samples';
import { NO_FILTER } from '../../models/filter';
import { FinanceService } from '../../services/finance.service';
import { TransactionsPage } from './transactions.page';

describe('TransactionsPage', () => {
  let component: TransactionsPage;
  let fixture: ComponentFixture<TransactionsPage>;

  beforeEach(async () => {
    const finance = {
      categories$: of([EXPENSE.category, INCOME.category]),
      month$: new BehaviorSubject('2026-01'),
      report$: of(REPORT),
      transactions$: of([EXPENSE, INCOME]),
    };
    TestBed.configureTestingModule({ providers: [{ provide: FinanceService, useValue: finance }] });
    fixture = TestBed.createComponent(TransactionsPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  const cards = () => fixture.nativeElement.querySelectorAll('app-transaction-card').length;

  it('should show the transactions that match the filter', async () => {
    expect(cards()).toBe(2);

    component.filter.set({ ...NO_FILTER, category: INCOME.category.id });
    await fixture.whenStable();
    expect(cards()).toBe(1);
  });

  it('should show whether the list can lack transactions', () => {
    expect(component.isFiltered()).toBe(false);
    component.filter.set({ ...NO_FILTER, sortBy: 'oldest' });
    expect(component.isFiltered()).toBe(false);
    component.filter.set({ ...NO_FILTER, filterBy: 'income' });
    expect(component.isFiltered()).toBe(true);
    component.filter.set({ ...NO_FILTER, category: 'c1' });
    expect(component.isFiltered()).toBe(true);
  });
});

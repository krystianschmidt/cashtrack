import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EXPENSE, INCOME } from '../../../testing/samples';
import { Filter, NO_FILTER } from '../../models/filter';
import { Transaction } from '../../models/transaction';
import { toIsoDate } from '../../services/finance.service';
import { TransactionListComponent } from './transaction-list.component';

describe('TransactionListComponent', () => {
  const second: Transaction = { ...EXPENSE, id: 't3', amount: -7, description: 'Bread' };
  let component: TransactionListComponent;
  let fixture: ComponentFixture<TransactionListComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(TransactionListComponent);
    component = fixture.componentInstance;
  });

  function show(transactions: Transaction[] | undefined) {
    fixture.componentRef.setInput('transactions', transactions);
    return fixture.whenStable();
  }

  function descriptions(filter: Partial<Filter>) {
    fixture.componentRef.setInput('filter', { ...NO_FILTER, ...filter });
    return component.groups().flatMap(group => group.transactions).map(transaction => transaction.description);
  }

  it('should group the transactions by date', async () => {
    await show([second, EXPENSE, INCOME]);

    expect(component.groups()).toEqual([
      { date: '2026-01-15', transactions: [second, EXPENSE] },
      { date: '2026-01-02', transactions: [INCOME] },
    ]);
    expect(fixture.nativeElement.textContent).toContain('Friday, January 2');
  });

  it('should call today and yesterday by their names', async () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    await show([{ ...EXPENSE, date: toIsoDate(new Date()) }, { ...INCOME, date: toIsoDate(yesterday) }]);

    const headings = [...fixture.nativeElement.querySelectorAll('ion-item-divider')];
    expect(headings.map(heading => heading.textContent.trim())).toEqual(['Today', 'Yesterday']);
  });

  it('should sort and filter', async () => {
    await show([second, EXPENSE, INCOME]);

    expect(descriptions({ sortBy: 'oldest' })).toEqual(['January', 'Weekly shopping', 'Bread']);
    expect(descriptions({ sortBy: 'highest' })).toEqual(['January', 'Weekly shopping', 'Bread']);
    expect(descriptions({ filterBy: 'expense', sortBy: 'lowest' })).toEqual(['Bread', 'Weekly shopping']);
    expect(descriptions({ filterBy: 'income' })).toEqual(['January']);
    expect(descriptions({ category: INCOME.category.id })).toEqual(['January']);
    expect(descriptions({ category: INCOME.category.id, filterBy: 'expense' })).toEqual([]);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('No transaction matches the filter');
  });

  it('should say that there are none, but only when it is known', async () => {
    await show(undefined);
    expect(fixture.nativeElement.textContent).not.toContain('No transactions');
    await show([]);
    expect(fixture.nativeElement.textContent).toContain('No transactions');
  });
});

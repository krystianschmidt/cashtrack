import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { EXPENSE, INCOME } from '../../../../testing/samples';
import { Transaction } from '../../../models/transaction';
import { toIsoDate } from '../../../services/finance.service';
import { SharedModule } from '../../shared.module';
import { TransactionListComponent } from './transaction-list.component';

describe('TransactionListComponent', () => {
  const second: Transaction = { ...EXPENSE, id: 't3', amount: -7, description: 'Bread' };
  let component: TransactionListComponent;
  let fixture: ComponentFixture<TransactionListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule, IonicModule.forRoot()],
    }).compileComponents();

    fixture = TestBed.createComponent(TransactionListComponent);
    component = fixture.componentInstance;
  });

  function show(transactions: Transaction[] | null) {
    fixture.componentRef.setInput('transactions', transactions);
    fixture.detectChanges();
  }

  function descriptions(filterBy: 'all' | 'income' | 'expense', sortBy: 'newest' | 'oldest' | 'highest' | 'lowest') {
    fixture.componentRef.setInput('filter', { filterBy, sortBy, category: null });
    fixture.detectChanges();
    return component.groups.flatMap(group => group.transactions).map(transaction => transaction.description);
  }

  it('should group the transactions by date', () => {
    show([second, EXPENSE, INCOME]);

    expect(component.groups).toEqual([
      { date: '2026-01-15', transactions: [second, EXPENSE] },
      { date: '2026-01-02', transactions: [INCOME] },
    ]);
    expect(fixture.nativeElement.textContent).toContain('Friday, 2 January');
  });

  it('should call today and yesterday by their names', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    show([{ ...EXPENSE, date: toIsoDate(new Date()) }, { ...INCOME, date: toIsoDate(yesterday) }]);

    const headings = [...fixture.nativeElement.querySelectorAll('ion-item-divider')];
    expect(headings.map(heading => heading.textContent.trim())).toEqual(['Today', 'Yesterday']);
  });

  it('should sort and filter', () => {
    show([second, EXPENSE, INCOME]);

    expect(descriptions('all', 'oldest')).toEqual(['January', 'Weekly shopping', 'Bread']);
    expect(descriptions('all', 'highest')).toEqual(['January', 'Weekly shopping', 'Bread']);
    expect(descriptions('expense', 'lowest')).toEqual(['Bread', 'Weekly shopping']);
    expect(descriptions('income', 'newest')).toEqual(['January']);
  });

  it('should say that there are none, but only when it is known', () => {
    show(null);
    expect(fixture.nativeElement.textContent).not.toContain('No transactions');
    show([]);
    expect(fixture.nativeElement.textContent).toContain('No transactions');
  });
});

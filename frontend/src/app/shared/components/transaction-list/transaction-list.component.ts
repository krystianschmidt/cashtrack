import { Component, Input, OnChanges } from '@angular/core';

import { NO_FILTER } from '../../../models/filter';
import { Transaction } from '../../../models/transaction';
import { toIsoDate } from '../../../services/finance.service';

interface TransactionGroup {
  date: string;
  transactions: Transaction[];
}

@Component({
  selector: 'transaction-list',
  templateUrl: './transaction-list.component.html',
  styleUrls: ['./transaction-list.component.scss'],
})
export class TransactionListComponent implements OnChanges {
  /** The newest first, as they come from the API. Null as long as they are unknown. */
  @Input() transactions: Transaction[] | null = null;
  @Input() filter = NO_FILTER;

  groups: TransactionGroup[] = [];

  ngOnChanges() {
    this.groups = [];
    for (const transaction of this.sort(this.select(this.transactions ?? []))) {
      const group = this.groups.at(-1);
      if (group?.date === transaction.date) {
        group.transactions.push(transaction);
      } else {
        this.groups.push({ date: transaction.date, transactions: [transaction] });
      }
    }
  }

  isToday(date: string): boolean {
    return date === toIsoDate(new Date());
  }

  isYesterday(date: string): boolean {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return date === toIsoDate(yesterday);
  }

  private select(transactions: Transaction[]): Transaction[] {
    const { filterBy, category } = this.filter;
    return transactions.filter(transaction =>
      (filterBy === 'all' || filterBy === (transaction.amount > 0 ? 'income' : 'expense')) &&
      (category === null || category === transaction.category.id));
  }

  private sort(transactions: Transaction[]): Transaction[] {
    switch (this.filter.sortBy) {
      case 'highest':
        return [...transactions].sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount));
      case 'lowest':
        return [...transactions].sort((a, b) => Math.abs(a.amount) - Math.abs(b.amount));
      case 'oldest':
        return [...transactions].reverse();
      default:
        return transactions;
    }
  }
}

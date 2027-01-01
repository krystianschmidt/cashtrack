import { DatePipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { IonItemDivider, IonItemGroup, IonLabel, IonList, IonText } from '@ionic/angular';

import { Filter, NO_FILTER } from '../../models/filter';
import { Transaction } from '../../models/transaction';
import { toIsoDate } from '../../services/finance.service';
import { TEXTS } from '../../texts/texts';
import { TransactionCardComponent } from './transaction-card/transaction-card.component';

interface TransactionGroup {
  date: string;
  transactions: Transaction[];
}

@Component({
  selector: 'app-transaction-list',
  templateUrl: './transaction-list.component.html',
  styleUrl: './transaction-list.component.scss',
  imports: [DatePipe, IonItemDivider, IonItemGroup, IonLabel, IonList, IonText, TransactionCardComponent],
})
export class TransactionListComponent {
  /** The newest first, as they come from the API. Null as long as they are unknown. */
  readonly transactions = input<Transaction[] | null>(null);
  readonly filter = input(NO_FILTER);
  readonly texts = inject(TEXTS);

  readonly groups = computed(() => {
    const groups: TransactionGroup[] = [];
    for (const transaction of sort(select(this.transactions() ?? [], this.filter()), this.filter())) {
      const group = groups.at(-1);
      if (group?.date === transaction.date) {
        group.transactions.push(transaction);
      } else {
        groups.push({ date: transaction.date, transactions: [transaction] });
      }
    }
    return groups;
  });

  isToday(date: string): boolean {
    return date === toIsoDate(new Date());
  }

  isYesterday(date: string): boolean {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return date === toIsoDate(yesterday);
  }
}

function select(transactions: Transaction[], { filterBy, category }: Filter): Transaction[] {
  return transactions.filter(transaction =>
    (filterBy === 'all' || filterBy === (transaction.amount > 0 ? 'income' : 'expense')) &&
    (category === null || category === transaction.category.id));
}

function sort(transactions: Transaction[], { sortBy }: Filter): Transaction[] {
  switch (sortBy) {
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

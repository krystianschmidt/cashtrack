import { Component, inject, Input, ViewChild } from '@angular/core';
import { IonModal } from '@ionic/angular';

import { CategoryReport, Report } from '../../../models/report';
import { FinanceService } from '../../../services/finance.service';
import { Filter } from '../components/filter-transaction-list/filter-transaction-list.model';

@Component({
  selector: 'transaction-page',
  templateUrl: './transaction-page.component.html',
  styleUrls: ['./transaction-page.component.scss'],
})
export class TransactionPageComponent {
  @ViewChild(IonModal) modal!: IonModal;
  @Input() filter: Filter = { filterBy: 'all', sortBy: 'newest', category: null };

  readonly finance = inject(FinanceService);

  /** The category with the highest income or expenses, if there are any. */
  biggest(kind: 'income' | 'expenses', report: Report): CategoryReport | undefined {
    return report.categories
      .filter(category => category[kind] > 0)
      .sort((a, b) => b[kind] - a[kind])[0];
  }

  overBudget(report: Report): CategoryReport[] {
    return report.categories.filter(category => category.budgetExceeded);
  }

  cancel() {
    this.modal.dismiss(null, 'cancel');
  }
}

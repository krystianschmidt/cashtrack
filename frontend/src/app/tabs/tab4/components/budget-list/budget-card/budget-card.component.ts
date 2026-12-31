import { Component, inject, Input } from '@angular/core';

import { CategoryReport } from '../../../../../models/report';
import { FinanceService } from '../../../../../services/finance.service';

@Component({
  selector: 'budget-card',
  templateUrl: './budget-card.component.html',
  styleUrls: ['./budget-card.component.scss'],
})
export class BudgetCardComponent {
  @Input({ required: true }) budget!: CategoryReport;

  private readonly finance = inject(FinanceService);

  /** Only removes the budget, not the category. */
  delete() {
    return this.finance.updateCategory({ ...this.budget.category, budget: null });
  }
}

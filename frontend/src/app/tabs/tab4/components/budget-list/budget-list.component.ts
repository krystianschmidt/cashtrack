import { Component, inject } from '@angular/core';
import { map } from 'rxjs';

import { FinanceService } from '../../../../services/finance.service';

@Component({
  selector: 'budget-list',
  templateUrl: './budget-list.component.html',
  styleUrls: ['./budget-list.component.scss'],
})
export class BudgetListComponent {
  /** The categories with a budget and what is spent of it in the selected month. */
  readonly budgets$ = inject(FinanceService).report$.pipe(
    map(report => report?.categories.filter(({ category }) => category.budget !== null)),
  );
}

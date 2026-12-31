import { Component, inject } from '@angular/core';

import { FinanceService, toIsoDate } from '../../../services/finance.service';

/** Sets the month for all pages. */
@Component({
  selector: 'select-month',
  templateUrl: './select-month.component.html',
  styleUrls: ['./select-month.component.scss'],
})
export class SelectMonthComponent {
  readonly finance = inject(FinanceService);
  /** The last two years, such as 2026-12, the newest first. */
  readonly months = Array.from({ length: 24 }, (_, monthsAgo) => {
    const now = new Date();
    return toIsoDate(new Date(now.getFullYear(), now.getMonth() - monthsAgo)).slice(0, 7);
  });
}

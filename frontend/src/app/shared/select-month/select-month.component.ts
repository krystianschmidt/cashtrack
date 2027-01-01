import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { IonButton, IonIcon, IonSelect, IonSelectOption } from '@ionic/angular';
import { map } from 'rxjs';

import { addMonths, FinanceService, toIsoDate } from '../../services/finance.service';
import { TEXTS } from '../../texts/texts';

/** Sets the month for all pages. */
@Component({
  selector: 'app-select-month',
  templateUrl: './select-month.component.html',
  styleUrl: './select-month.component.scss',
  imports: [AsyncPipe, DatePipe, IonButton, IonIcon, IonSelect, IonSelectOption],
})
export class SelectMonthComponent {
  readonly finance = inject(FinanceService);
  readonly texts = inject(TEXTS);

  /** The last two years and the selected month, such as 2026-12, the newest first. */
  readonly months$ = this.finance.month$.pipe(map(selected => {
    const thisMonth = toIsoDate(new Date()).slice(0, 7);
    const months = Array.from({ length: 24 }, (_, monthsAgo) => addMonths(thisMonth, -monthsAgo));
    return months.includes(selected) ? months : [...months, selected].sort().reverse();
  }));

  move(months: number) {
    this.finance.month$.next(addMonths(this.finance.month$.value, months));
  }
}

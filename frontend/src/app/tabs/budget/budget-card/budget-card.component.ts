import { CurrencyPipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { IonButton, IonCard, IonIcon, IonItem, IonLabel, IonProgressBar } from '@ionic/angular';

import { CategoryReport } from '../../../models/report';
import { FinanceService } from '../../../services/finance.service';
import { TEXTS } from '../../../texts/texts';

@Component({
  selector: 'app-budget-card',
  templateUrl: './budget-card.component.html',
  imports: [CurrencyPipe, IonButton, IonCard, IonIcon, IonItem, IonLabel, IonProgressBar],
})
export class BudgetCardComponent {
  readonly budget = input.required<CategoryReport>();
  readonly texts = inject(TEXTS);

  private readonly finance = inject(FinanceService);

  /** Only removes the budget, not the category. */
  delete() {
    return this.finance.updateCategory({ ...this.budget().category, budget: null });
  }
}

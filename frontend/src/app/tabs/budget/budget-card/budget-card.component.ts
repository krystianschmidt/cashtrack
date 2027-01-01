import { CurrencyPipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { IonButton, IonCard, IonIcon, IonItem, IonLabel, IonProgressBar } from '@ionic/angular';

import { CategoryReport } from '../../../models/report';
import { DialogService } from '../../../services/dialog.service';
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

  private readonly dialogs = inject(DialogService);
  private readonly finance = inject(FinanceService);

  /** Only removes the budget, not the category. */
  async delete() {
    const { category } = this.budget();
    if (await this.dialogs.confirm(this.texts.budget.reallyRemove(category.name))) {
      await this.finance.updateCategory({ ...category, budget: null });
    }
  }
}

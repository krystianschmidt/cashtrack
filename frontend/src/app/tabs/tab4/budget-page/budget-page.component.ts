import { Component, inject, ViewChild } from '@angular/core';
import { IonModal } from '@ionic/angular';

import { Category } from '../../../models/category';
import { FinanceService } from '../../../services/finance.service';
import { AMOUNT_PATTERN, parseAmount } from '../../../shared/amount';

@Component({
  selector: 'budget-page',
  templateUrl: './budget-page.component.html',
  styleUrls: ['./budget-page.component.scss'],
})
export class BudgetPageComponent {
  @ViewChild(IonModal) modal!: IonModal;
  category?: Category;
  /** As the user enters it. */
  budget = '';

  readonly amountPattern = AMOUNT_PATTERN;
  readonly finance = inject(FinanceService);

  selectCategory(category: Category) {
    this.category = category;
    this.budget = category.budget?.toFixed(2) ?? '';
  }

  async saveBudget() {
    await this.finance.updateCategory({ ...this.category!, budget: parseAmount(this.budget) });
    await this.modal.dismiss();
  }

  cancel() {
    return this.modal.dismiss(null, 'cancel');
  }

  reset() {
    this.category = undefined;
    this.budget = '';
  }
}

import { Component, inject, ViewChild } from '@angular/core';
import { IonModal } from '@ionic/angular';

import { Category } from '../../../models/category';
import { FinanceService } from '../../../services/finance.service';

@Component({
  selector: 'budget-page',
  templateUrl: './budget-page.component.html',
  styleUrls: ['./budget-page.component.scss'],
})
export class BudgetPageComponent {
  @ViewChild(IonModal) modal!: IonModal;
  category?: Category;
  budget: number | null = null;

  readonly finance = inject(FinanceService);

  selectCategory(category: Category) {
    this.category = category;
    this.budget = category.budget;
  }

  async saveBudget() {
    await this.finance.updateCategory({ ...this.category!, budget: this.budget });
    await this.modal.dismiss();
  }

  cancel() {
    return this.modal.dismiss(null, 'cancel');
  }

  reset() {
    this.category = undefined;
    this.budget = null;
  }
}

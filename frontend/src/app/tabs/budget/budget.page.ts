import { Component, computed, inject, linkedSignal, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonInput,
  IonItem,
  IonModal,
  IonRefresher,
  IonRefresherContent,
  IonRow,
  IonSelect,
  IonSelectOption,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { Category } from '../../models/category';
import { FinanceService } from '../../services/finance.service';
import { AMOUNT_PATTERN, formatAmount, parseAmount } from '../../shared/amount';
import { LoadingComponent } from '../../shared/loading/loading.component';
import { SelectMonthComponent } from '../../shared/select-month/select-month.component';
import { LANGUAGE, TEXTS } from '../../texts/texts';
import { BudgetCardComponent } from './budget-card/budget-card.component';

@Component({
  selector: 'app-budget',
  templateUrl: './budget.page.html',
  imports: [
    BudgetCardComponent,
    FormsModule,
    IonButton,
    IonButtons,
    IonCol,
    IonContent,
    IonGrid,
    IonHeader,
    IonInput,
    IonItem,
    IonModal,
    IonRefresher,
    IonRefresherContent,
    IonRow,
    IonSelect,
    IonSelectOption,
    IonText,
    IonTitle,
    IonToolbar,
    LoadingComponent,
    SelectMonthComponent,
  ],
})
export class BudgetPage {
  /** What the user selects in the dialog. */
  readonly category = signal<Category | undefined>(undefined);
  /** As the user enters it. Every category starts with its current budget. */
  readonly budget = linkedSignal(() => {
    const budget = this.category()?.budget;
    return budget ? formatAmount(budget, this.language) : '';
  });

  readonly modal = viewChild.required(IonModal);
  readonly amountPattern = AMOUNT_PATTERN;
  readonly finance = inject(FinanceService);
  readonly texts = inject(TEXTS);
  private readonly language = inject(LANGUAGE);

  /** The categories with a budget and what is spent of it in the selected month. */
  readonly budgets = computed(() =>
    this.finance.report()?.categories.filter(({ category }) => category.budget !== null));

  async save() {
    await this.finance.updateCategory({ ...this.category()!, budget: parseAmount(this.budget()) });
    await this.modal().dismiss();
  }

  reset() {
    this.category.set(undefined);
    this.budget.set('');
  }
}

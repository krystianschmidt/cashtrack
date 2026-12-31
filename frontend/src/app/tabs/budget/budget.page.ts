import { AsyncPipe } from '@angular/common';
import { Component, inject, linkedSignal, signal, viewChild } from '@angular/core';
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
  IonRow,
  IonSelect,
  IonSelectOption,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { map } from 'rxjs';

import { Category } from '../../models/category';
import { FinanceService } from '../../services/finance.service';
import { AMOUNT_PATTERN, parseAmount } from '../../shared/amount';
import { SelectMonthComponent } from '../../shared/select-month/select-month.component';
import { BudgetCardComponent } from './budget-card/budget-card.component';

@Component({
  selector: 'app-budget',
  templateUrl: './budget.page.html',
  imports: [
    AsyncPipe,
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
    IonRow,
    IonSelect,
    IonSelectOption,
    IonText,
    IonTitle,
    IonToolbar,
    SelectMonthComponent,
  ],
})
export class BudgetPage {
  /** What the user selects in the dialog. */
  readonly category = signal<Category | undefined>(undefined);
  /** As the user enters it. Every category starts with its current budget. */
  readonly budget = linkedSignal(() => this.category()?.budget?.toFixed(2) ?? '');

  readonly modal = viewChild.required(IonModal);
  readonly amountPattern = AMOUNT_PATTERN;
  readonly finance = inject(FinanceService);

  /** The categories with a budget and what is spent of it in the selected month. */
  readonly budgets$ = this.finance.report$.pipe(
    map(report => report?.categories.filter(({ category }) => category.budget !== null)),
  );

  async save() {
    await this.finance.updateCategory({ ...this.category()!, budget: parseAmount(this.budget()) });
    await this.modal().dismiss();
  }

  reset() {
    this.category.set(undefined);
    this.budget.set('');
  }
}

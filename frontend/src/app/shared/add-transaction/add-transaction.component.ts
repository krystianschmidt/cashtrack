import { Component, inject, input, linkedSignal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonList,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';

import { NewTransaction, Transaction } from '../../models/transaction';
import { FinanceService, toIsoDate } from '../../services/finance.service';
import { LANGUAGE, TEXTS } from '../../texts/texts';
import { AMOUNT_PATTERN, formatAmount, parseAmount } from '../amount';
import { LoadingComponent } from '../loading/loading.component';

@Component({
  selector: 'app-add-transaction',
  templateUrl: './add-transaction.component.html',
  styleUrl: './add-transaction.component.scss',
  imports: [
    FormsModule,
    IonButton,
    IonButtons,
    IonContent,
    IonFooter,
    IonHeader,
    IonIcon,
    IonInput,
    IonItem,
    IonList,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToolbar,
    LoadingComponent,
  ],
})
export class AddTransactionComponent {
  readonly isExpense = input(false);
  /** The transaction to change. Without it, the page adds a new one. */
  readonly transaction = input<Transaction>();

  /** As the user enters it, without a sign. */
  readonly amount = linkedSignal(() => {
    const transaction = this.transaction();
    return transaction ? formatAmount(Math.abs(transaction.amount), this.language) : '';
  });
  readonly categoryId = linkedSignal(() => this.transaction()?.category.id ?? '');
  readonly date = linkedSignal(() => this.transaction()?.date ?? toIsoDate(new Date()));
  readonly description = linkedSignal(() => this.transaction()?.description ?? '');
  readonly busy = signal(false);

  readonly amountPattern = AMOUNT_PATTERN;
  readonly finance = inject(FinanceService);
  readonly texts = inject(TEXTS);
  private readonly language = inject(LANGUAGE);
  private readonly modals = inject(ModalController);

  cancel() {
    return this.modals.dismiss(null, 'cancel');
  }

  async confirm() {
    const amount = parseAmount(this.amount());
    const data: NewTransaction = {
      categoryId: this.categoryId(),
      date: this.date(),
      amount: this.isExpense() ? -amount : amount,
      description: this.description(),
    };
    const id = this.transaction()?.id;
    this.busy.set(true);
    try {
      await (id ? this.finance.updateTransaction(id, data) : this.finance.createTransaction(data));
      await this.modals.dismiss(null, 'saved');
    } finally {
      this.busy.set(false);
    }
  }
}

import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import {
  IonButton,
  IonButtons,
  IonCol,
  IonContent,
  IonFooter,
  IonGrid,
  IonHeader,
  IonIcon,
  IonRow,
  IonText,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';

import { Transaction } from '../../../models/transaction';
import { DialogService } from '../../../services/dialog.service';
import { FinanceService } from '../../../services/finance.service';
import { TEXTS } from '../../../texts/texts';
import { AddTransactionComponent } from '../../add-transaction/add-transaction.component';

@Component({
  selector: 'app-transaction-detail',
  templateUrl: './transaction-detail.component.html',
  styleUrl: './transaction-detail.component.scss',
  imports: [
    CurrencyPipe,
    DatePipe,
    IonButton,
    IonButtons,
    IonCol,
    IonContent,
    IonFooter,
    IonGrid,
    IonHeader,
    IonIcon,
    IonRow,
    IonText,
    IonTitle,
    IonToolbar,
  ],
})
export class TransactionDetailComponent {
  readonly transaction = input.required<Transaction>();
  readonly isExpense = computed(() => this.transaction().amount < 0);
  readonly texts = inject(TEXTS);

  private readonly dialogs = inject(DialogService);
  private readonly finance = inject(FinanceService);
  private readonly modals = inject(ModalController);

  close() {
    return this.modals.dismiss();
  }

  async edit() {
    const modal = await this.modals.create({
      component: AddTransactionComponent,
      componentProps: { transaction: this.transaction(), isExpense: this.isExpense() },
    });
    await modal.present();
    if ((await modal.onDidDismiss()).role === 'saved') {
      await this.close();
    }
  }

  async delete() {
    if (await this.dialogs.confirm(this.texts.transaction.reallyRemove)) {
      await this.finance.deleteTransaction(this.transaction().id);
      await this.close();
    }
  }
}

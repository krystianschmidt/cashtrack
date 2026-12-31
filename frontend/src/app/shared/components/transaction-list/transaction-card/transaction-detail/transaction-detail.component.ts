import { Component, inject, Input } from '@angular/core';
import { AlertController, ModalController } from '@ionic/angular';

import { Transaction } from '../../../../../models/transaction';
import { FinanceService } from '../../../../../services/finance.service';
import { AddTransactionPageComponent } from '../../../add-transaction-page/add-transaction-page.component';

@Component({
  selector: 'transaction-detail',
  templateUrl: './transaction-detail.component.html',
  styleUrls: ['./transaction-detail.component.scss'],
})
export class TransactionDetailComponent {
  @Input({ required: true }) transaction!: Transaction;

  private readonly finance = inject(FinanceService);
  private readonly modals = inject(ModalController);
  private readonly alerts = inject(AlertController);

  get isExpense(): boolean {
    return this.transaction.amount < 0;
  }

  close() {
    return this.modals.dismiss();
  }

  async edit() {
    const modal = await this.modals.create({
      component: AddTransactionPageComponent,
      componentProps: { transaction: this.transaction, isExpense: this.isExpense },
    });
    await modal.present();
    if ((await modal.onDidDismiss()).role === 'saved') {
      await this.close();
    }
  }

  async delete() {
    const question = await this.alerts.create({
      header: 'Remove this transaction?',
      buttons: [{ text: 'No', role: 'cancel' }, { text: 'Yes', role: 'destructive' }],
    });
    await question.present();
    if ((await question.onDidDismiss()).role === 'destructive') {
      await this.finance.deleteTransaction(this.transaction.id);
      await this.close();
    }
  }
}

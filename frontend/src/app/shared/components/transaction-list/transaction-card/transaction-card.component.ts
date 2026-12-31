import { Component, inject, Input } from '@angular/core';
import { ModalController } from '@ionic/angular';

import { Transaction } from '../../../../models/transaction';
import { TransactionDetailComponent } from './transaction-detail/transaction-detail.component';

@Component({
  selector: 'transaction-card',
  templateUrl: './transaction-card.component.html',
  styleUrls: ['./transaction-card.component.scss'],
})
export class TransactionCardComponent {
  @Input({ required: true }) transaction!: Transaction;

  private readonly modals = inject(ModalController);

  async openTransactionDetails() {
    const modal = await this.modals.create({
      component: TransactionDetailComponent,
      componentProps: { transaction: this.transaction },
    });
    await modal.present();
  }
}

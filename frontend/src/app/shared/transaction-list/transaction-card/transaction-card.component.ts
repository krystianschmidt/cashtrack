import { CurrencyPipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { IonIcon, IonItem, IonLabel, ModalController } from '@ionic/angular';

import { Transaction } from '../../../models/transaction';
import { TransactionDetailComponent } from '../transaction-detail/transaction-detail.component';

@Component({
  selector: 'app-transaction-card',
  templateUrl: './transaction-card.component.html',
  styleUrl: './transaction-card.component.scss',
  imports: [CurrencyPipe, IonIcon, IonItem, IonLabel],
})
export class TransactionCardComponent {
  readonly transaction = input.required<Transaction>();

  private readonly modals = inject(ModalController);

  async openDetails() {
    const modal = await this.modals.create({
      component: TransactionDetailComponent,
      componentProps: { transaction: this.transaction() },
    });
    await modal.present();
  }
}

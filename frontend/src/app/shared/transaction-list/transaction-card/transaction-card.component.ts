import { CurrencyPipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { IonIcon, IonItem, IonLabel } from '@ionic/angular';

import { Transaction } from '../../../models/transaction';
import { DialogService } from '../../../services/dialog.service';
import { TEXTS } from '../../../texts/texts';
import { TransactionDetailComponent } from '../transaction-detail/transaction-detail.component';

@Component({
  selector: 'app-transaction-card',
  templateUrl: './transaction-card.component.html',
  styleUrl: './transaction-card.component.scss',
  imports: [CurrencyPipe, IonIcon, IonItem, IonLabel],
})
export class TransactionCardComponent {
  readonly transaction = input.required<Transaction>();

  private readonly dialogs = inject(DialogService);
  private readonly texts = inject(TEXTS);

  openDetails() {
    const inputs = { transaction: this.transaction() };
    return this.dialogs.open(TransactionDetailComponent, this.texts.transaction.title, inputs);
  }
}

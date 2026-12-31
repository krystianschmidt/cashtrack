import { Component, inject, Input, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';

import { NewTransaction, Transaction } from '../../../models/transaction';
import { FinanceService, toIsoDate } from '../../../services/finance.service';
import { AMOUNT_PATTERN, parseAmount } from '../../amount';

@Component({
  selector: 'add-transaction-page',
  templateUrl: './add-transaction-page.component.html',
  styleUrls: ['./add-transaction-page.component.scss'],
})
export class AddTransactionPageComponent implements OnInit {
  @Input() isExpense = false;
  /** The transaction to change. Without it, the page adds a new one. */
  @Input() transaction?: Transaction;

  /** As the user enters it, without a sign. */
  amount = '';
  categoryId = '';
  date = toIsoDate(new Date());
  description = '';
  busy = false;

  readonly amountPattern = AMOUNT_PATTERN;
  readonly finance = inject(FinanceService);
  private readonly modals = inject(ModalController);

  ngOnInit() {
    if (this.transaction) {
      this.amount = Math.abs(this.transaction.amount).toFixed(2);
      this.categoryId = this.transaction.category.id;
      this.date = this.transaction.date;
      this.description = this.transaction.description;
    }
  }

  cancel() {
    return this.modals.dismiss(null, 'cancel');
  }

  async confirm() {
    const data: NewTransaction = {
      categoryId: this.categoryId,
      date: this.date,
      amount: this.isExpense ? -parseAmount(this.amount) : parseAmount(this.amount),
      description: this.description,
    };
    this.busy = true;
    try {
      if (this.transaction) {
        await this.finance.updateTransaction(this.transaction.id, data);
      } else {
        await this.finance.createTransaction(data);
      }
      await this.modals.dismiss(null, 'saved');
    } finally {
      this.busy = false;
    }
  }
}

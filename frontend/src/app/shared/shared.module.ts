import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { AddTransactionPageComponent } from './components/add-transaction-page/add-transaction-page.component';
import { NavLinkComponent } from './components/nav-link/nav-link.component';
import { SelectMonthComponent } from './components/select-month/select-month.component';
import { TransactionCardComponent } from './components/transaction-list/transaction-card/transaction-card.component';
import { TransactionDetailComponent } from './components/transaction-list/transaction-card/transaction-detail/transaction-detail.component';
import { TransactionListComponent } from './components/transaction-list/transaction-list.component';

@NgModule({
  declarations: [
    AddTransactionPageComponent,
    NavLinkComponent,
    SelectMonthComponent,
    TransactionCardComponent,
    TransactionDetailComponent,
    TransactionListComponent,
  ],
  exports: [SelectMonthComponent, TransactionListComponent],
  imports: [CommonModule, FormsModule, IonicModule],
})
export class SharedModule {}

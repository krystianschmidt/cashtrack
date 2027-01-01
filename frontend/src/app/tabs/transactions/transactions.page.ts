import { Component, computed, inject, signal } from '@angular/core';
import {
  IonButton,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonIcon,
  IonRefresher,
  IonRefresherContent,
  IonRow,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { NO_FILTER } from '../../models/filter';
import { FinanceService } from '../../services/finance.service';
import { LoadingComponent } from '../../shared/loading/loading.component';
import { SelectMonthComponent } from '../../shared/select-month/select-month.component';
import { TransactionListComponent } from '../../shared/transaction-list/transaction-list.component';
import { TEXTS } from '../../texts/texts';
import { MonthReportComponent } from './month-report/month-report.component';
import { TransactionFilterComponent } from './transaction-filter/transaction-filter.component';

@Component({
  selector: 'app-transactions',
  templateUrl: './transactions.page.html',
  imports: [
    IonButton,
    IonCol,
    IonContent,
    IonGrid,
    IonHeader,
    IonIcon,
    IonRefresher,
    IonRefresherContent,
    IonRow,
    IonTitle,
    IonToolbar,
    LoadingComponent,
    MonthReportComponent,
    SelectMonthComponent,
    TransactionFilterComponent,
    TransactionListComponent,
  ],
})
export class TransactionsPage {
  readonly filter = signal(NO_FILTER);
  /** Whether the list can lack transactions. */
  readonly isFiltered = computed(() => this.filter().filterBy !== 'all' || this.filter().category !== null);

  readonly finance = inject(FinanceService);
  readonly texts = inject(TEXTS);
}

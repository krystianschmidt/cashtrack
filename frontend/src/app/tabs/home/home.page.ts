import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { IonCol, IonContent, IonGrid, IonHeader, IonIcon, IonRow, IonTitle, IonToolbar } from '@ionic/angular';

import { FinanceService } from '../../services/finance.service';
import { SelectMonthComponent } from '../../shared/select-month/select-month.component';
import { TransactionListComponent } from '../../shared/transaction-list/transaction-list.component';
import { TEXTS } from '../../texts/texts';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrl: './home.page.scss',
  imports: [
    AsyncPipe,
    CurrencyPipe,
    IonCol,
    IonContent,
    IonGrid,
    IonHeader,
    IonIcon,
    IonRow,
    IonTitle,
    IonToolbar,
    SelectMonthComponent,
    TransactionListComponent,
  ],
})
export class HomePage {
  readonly finance = inject(FinanceService);
  readonly texts = inject(TEXTS);
}

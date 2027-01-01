import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, viewChild } from '@angular/core';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { CategoryReport, Report } from '../../../models/report';
import { FinanceService } from '../../../services/finance.service';
import { LoadingComponent } from '../../../shared/loading/loading.component';
import { TEXTS } from '../../../texts/texts';

/** A button that opens the report for the selected month. */
@Component({
  selector: 'app-month-report',
  templateUrl: './month-report.component.html',
  imports: [
    CurrencyPipe,
    DatePipe,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonModal,
    IonTitle,
    IonToolbar,
    LoadingComponent,
  ],
})
export class MonthReportComponent {
  readonly modal = viewChild.required(IonModal);
  readonly finance = inject(FinanceService);
  readonly texts = inject(TEXTS);

  /** The category with the highest income or expenses, if there are any. */
  biggest(kind: 'income' | 'expenses', report: Report): CategoryReport | undefined {
    return report.categories
      .filter(category => category[kind] > 0)
      .sort((a, b) => b[kind] - a[kind])[0];
  }

  overBudget(report: Report): CategoryReport[] {
    return report.categories.filter(category => category.budgetExceeded);
  }
}

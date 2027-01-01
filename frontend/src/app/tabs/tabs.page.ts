import { Component, inject } from '@angular/core';
import {
  IonFab,
  IonFabButton,
  IonFabList,
  IonIcon,
  IonLabel,
  IonTabBar,
  IonTabButton,
  IonTabs,
} from '@ionic/angular';

import { DialogService } from '../services/dialog.service';
import { AddTransactionComponent } from '../shared/add-transaction/add-transaction.component';
import { TEXTS } from '../texts/texts';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.page.html',
  imports: [IonFab, IonFabButton, IonFabList, IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs],
})
export class TabsPage {
  readonly texts = inject(TEXTS);
  private readonly dialogs = inject(DialogService);

  addTransaction(isExpense: boolean) {
    const { addExpense, addIncome } = this.texts.transaction;
    return this.dialogs.open(AddTransactionComponent, isExpense ? addExpense : addIncome, { isExpense });
  }
}

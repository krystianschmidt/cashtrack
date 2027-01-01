import { Component, inject } from '@angular/core';
import {
  IonFab,
  IonFabButton,
  IonFabList,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  ModalController,
} from '@ionic/angular';

import { AddTransactionComponent } from '../shared/add-transaction/add-transaction.component';
import { TEXTS } from '../texts/texts';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.page.html',
  imports: [IonFab, IonFabButton, IonFabList, IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs],
})
export class TabsPage {
  readonly texts = inject(TEXTS);
  private readonly modals = inject(ModalController);
  private readonly routerOutlet = inject(IonRouterOutlet);

  async addTransaction(isExpense: boolean) {
    const modal = await this.modals.create({
      presentingElement: this.routerOutlet.nativeEl,
      component: AddTransactionComponent,
      componentProps: { isExpense },
    });
    await modal.present();
  }
}

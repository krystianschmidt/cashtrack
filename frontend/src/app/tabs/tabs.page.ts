import { Component, inject } from '@angular/core';
import { IonRouterOutlet, ModalController } from '@ionic/angular';

import { AddTransactionPageComponent } from '../shared/components/add-transaction-page/add-transaction-page.component';

@Component({
  selector: 'tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
})
export class TabsPage {
  private readonly modals = inject(ModalController);
  private readonly routerOutlet = inject(IonRouterOutlet);

  async addTransaction(isExpense: boolean) {
    const modal = await this.modals.create({
      presentingElement: this.routerOutlet.nativeEl,
      component: AddTransactionPageComponent,
      componentProps: { isExpense },
    });
    await modal.present();
  }
}

import { Component, inject } from '@angular/core';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonText,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';

import { Category } from '../../../models/category';
import { FinanceService } from '../../../services/finance.service';
import { LoadingComponent } from '../../../shared/loading/loading.component';
import { TEXTS } from '../../../texts/texts';
import { EditCategoryComponent } from './edit-category/edit-category.component';

@Component({
  selector: 'app-categories',
  templateUrl: './categories.component.html',
  imports: [
    IonButton,
    IonButtons,
    IonContent,
    IonFab,
    IonFabButton,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonText,
    IonTitle,
    IonToolbar,
    LoadingComponent,
  ],
})
export class CategoriesComponent {
  readonly finance = inject(FinanceService);
  readonly texts = inject(TEXTS);
  private readonly modals = inject(ModalController);

  /** Without a category, the dialog creates a new one. */
  async edit(category?: Category) {
    const modal = await this.modals.create({ component: EditCategoryComponent, componentProps: { category } });
    await modal.present();
  }

  close() {
    return this.modals.dismiss();
  }
}

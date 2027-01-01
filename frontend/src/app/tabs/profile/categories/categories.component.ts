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
import { DialogService } from '../../../services/dialog.service';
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
  private readonly dialogs = inject(DialogService);
  private readonly modals = inject(ModalController);

  /** Without a category, the dialog creates a new one. */
  edit(category?: Category) {
    const { edit, new: create } = this.texts.categories;
    return this.dialogs.open(EditCategoryComponent, category ? edit : create, { category });
  }

  async delete({ id, name }: Category) {
    if (await this.dialogs.confirm(this.texts.categories.reallyRemove(name))) {
      await this.finance.deleteCategory(id);
    }
  }

  close() {
    return this.modals.dismiss();
  }
}

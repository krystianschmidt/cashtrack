import { Component, inject } from '@angular/core';
import { ModalController } from '@ionic/angular';

import { Category } from '../../../../../models/category';
import { FinanceService } from '../../../../../services/finance.service';
import { CreateCategoryModalComponent } from './create-category-modal/create-category-modal.component';

@Component({
  selector: 'categories-modal',
  templateUrl: './categories-modal.component.html',
  styleUrls: ['./categories-modal.component.scss'],
})
export class CategoriesModalComponent {
  readonly finance = inject(FinanceService);
  private readonly modals = inject(ModalController);

  /** Without a category, the dialog creates a new one. */
  async openCategory(category?: Category) {
    const modal = await this.modals.create({
      component: CreateCategoryModalComponent,
      componentProps: { category },
    });
    await modal.present();
  }

  cancel() {
    return this.modals.dismiss(null, 'cancel');
  }
}

import { Component, inject, input, linkedSignal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';

import { Category } from '../../../../models/category';
import { FinanceService } from '../../../../services/finance.service';
import { CATEGORY_COLORS } from '../../../../shared/category-colors';
import { CATEGORY_ICONS } from '../../../../shared/icons';
import { TEXTS } from '../../../../texts/texts';

@Component({
  selector: 'app-edit-category',
  templateUrl: './edit-category.component.html',
  styleUrls: ['../../../../shared/choices.scss', './edit-category.component.scss'],
  imports: [
    FormsModule,
    IonButton,
    IonButtons,
    IonContent,
    IonFooter,
    IonHeader,
    IonIcon,
    IonInput,
    IonItem,
    IonTitle,
    IonToolbar,
  ],
})
export class EditCategoryComponent {
  /** The category to change. Without it, the dialog creates a new one. */
  readonly category = input<Category>();
  readonly texts = inject(TEXTS);

  readonly icons = CATEGORY_ICONS;
  readonly colors = CATEGORY_COLORS;

  readonly name = linkedSignal(() => this.category()?.name ?? '');
  readonly icon = linkedSignal(() => this.category()?.icon ?? 'cart');
  readonly color = linkedSignal(() => this.category()?.color ?? '#9B59B6');
  readonly busy = signal(false);

  private readonly finance = inject(FinanceService);
  private readonly modals = inject(ModalController);

  async save() {
    const category = this.category();
    const data = { name: this.name(), icon: this.icon(), color: this.color() };
    this.busy.set(true);
    try {
      await (category
        ? this.finance.updateCategory({ ...category, ...data })
        : this.finance.createCategory({ ...data, budget: null }));
      await this.modals.dismiss(null, 'saved');
    } finally {
      this.busy.set(false);
    }
  }

  cancel() {
    return this.modals.dismiss(null, 'cancel');
  }
}

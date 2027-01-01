import { Component, inject, input, linkedSignal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonRow,
  IonTitle,
  IonToolbar,
  ModalController,
  PopoverController,
} from '@ionic/angular';

import { Category } from '../../../../models/category';
import { FinanceService } from '../../../../services/finance.service';
import { CATEGORY_ICONS } from '../../../../shared/icons';
import { TEXTS } from '../../../../texts/texts';
import { ColorPickerComponent } from './color-picker/color-picker.component';
import { IconPickerComponent } from './icon-picker/icon-picker.component';

@Component({
  selector: 'app-edit-category',
  templateUrl: './edit-category.component.html',
  styleUrl: './pickers.scss',
  imports: [
    FormsModule,
    IonButton,
    IonButtons,
    IonCol,
    IonContent,
    IonGrid,
    IonHeader,
    IonIcon,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonRow,
    IonTitle,
    IonToolbar,
  ],
})
export class EditCategoryComponent {
  /** The category to change. Without it, the dialog creates a new one. */
  readonly category = input<Category>();
  readonly texts = inject(TEXTS);

  readonly availableIcons = CATEGORY_ICONS.slice(0, 9);
  readonly availableColors = [
    '#9B59B6',
    '#1ABC9C',
    '#26A65B',
    '#FF5733',
    '#FFC300',
    '#DAF7A6',
    '#900C3F',
    '#29ABE2',
    '#F64747',
  ];

  readonly name = linkedSignal(() => this.category()?.name ?? '');
  readonly icon = linkedSignal(() => this.category()?.icon ?? this.availableIcons[0]);
  readonly color = linkedSignal(() => this.category()?.color ?? this.availableColors[0]);
  readonly busy = signal(false);

  private readonly finance = inject(FinanceService);
  private readonly modals = inject(ModalController);
  private readonly popovers = inject(PopoverController);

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

  async openIconPicker() {
    const popover = await this.popovers.create({
      component: IconPickerComponent,
      componentProps: { icon: this.icon(), color: this.color() },
      translucent: true,
    });
    await popover.present();
    const { data } = await popover.onWillDismiss<string>();
    this.icon.update(icon => data ?? icon);
  }

  async openColorPicker() {
    const popover = await this.popovers.create({
      component: ColorPickerComponent,
      componentProps: { color: this.color() },
      translucent: true,
    });
    await popover.present();
    const { data } = await popover.onWillDismiss<string>();
    this.color.update(color => data ?? color);
  }

  cancel() {
    return this.modals.dismiss(null, 'cancel');
  }
}

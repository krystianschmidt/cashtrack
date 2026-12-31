import { Component, inject, Input, OnInit } from '@angular/core';
import { ModalController, PopoverController } from '@ionic/angular';

import { Category } from '../../../../../../models/category';
import { FinanceService } from '../../../../../../services/finance.service';
import { ColorPickerComponent } from './color-picker/color-picker.component';
import { IconPickerComponent } from './icon-picker/icon-picker.component';

@Component({
  selector: 'create-category-modal',
  templateUrl: './create-category-modal.component.html',
  styleUrls: ['./create-category-modal.component.scss'],
})
export class CreateCategoryModalComponent implements OnInit {
  readonly availableIcons = [
    'cart',
    'fast-food',
    'restaurant',
    'cash',
    'card',
    'wallet',
    'business',
    'pricetag',
    'basket',
  ];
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

  /** The category to change. Without it, the dialog creates a new one. */
  @Input() category?: Category;

  name = '';
  icon = this.availableIcons[0];
  color = this.availableColors[0];
  busy = false;

  private readonly finance = inject(FinanceService);
  private readonly modals = inject(ModalController);
  private readonly popovers = inject(PopoverController);

  ngOnInit() {
    if (this.category) {
      this.name = this.category.name;
      this.icon = this.category.icon;
      this.color = this.category.color;
    }
  }

  async save() {
    const { name, icon, color } = this;
    this.busy = true;
    try {
      if (this.category) {
        await this.finance.updateCategory({ ...this.category, name, icon, color });
      } else {
        await this.finance.createCategory({ name, icon, color, budget: null });
      }
      await this.modals.dismiss(null, 'saved');
    } finally {
      this.busy = false;
    }
  }

  async openIconPicker() {
    const popover = await this.popovers.create({
      component: IconPickerComponent,
      componentProps: { icon: this.icon, color: this.color },
      translucent: true,
    });
    await popover.present();
    this.icon = (await popover.onWillDismiss()).data ?? this.icon;
  }

  async openColorPicker() {
    const popover = await this.popovers.create({
      component: ColorPickerComponent,
      componentProps: { color: this.color },
      translucent: true,
    });
    await popover.present();
    this.color = (await popover.onWillDismiss()).data ?? this.color;
  }

  cancel() {
    return this.modals.dismiss(null, 'cancel');
  }
}

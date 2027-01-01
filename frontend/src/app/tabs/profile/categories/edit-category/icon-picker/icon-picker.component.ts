import { Component, inject, input, model } from '@angular/core';
import { IonButton, IonCol, IonGrid, IonIcon, IonRow, PopoverController } from '@ionic/angular';

import { CATEGORY_ICONS } from '../../../../../shared/icons';
import { TEXTS } from '../../../../../texts/texts';

/** Offers the icons that the form for categories does not show. */
@Component({
  selector: 'app-icon-picker',
  templateUrl: './icon-picker.component.html',
  styleUrl: '../pickers.scss',
  imports: [IonButton, IonCol, IonGrid, IonIcon, IonRow],
})
export class IconPickerComponent {
  readonly icon = model('');
  readonly color = input('');
  readonly texts = inject(TEXTS);

  readonly availableIcons = CATEGORY_ICONS.slice(9);

  private readonly popovers = inject(PopoverController);

  close() {
    return this.popovers.dismiss(this.icon());
  }
}

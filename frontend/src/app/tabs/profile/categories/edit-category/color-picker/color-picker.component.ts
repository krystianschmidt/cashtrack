import { Component, inject, model } from '@angular/core';
import { IonButton, IonCol, IonGrid, IonRow, PopoverController } from '@ionic/angular';

import { TEXTS } from '../../../../../texts/texts';

/** Offers the colors that the form for categories does not show. */
@Component({
  selector: 'app-color-picker',
  templateUrl: './color-picker.component.html',
  styleUrl: '../pickers.scss',
  imports: [IonButton, IonCol, IonGrid, IonRow],
})
export class ColorPickerComponent {
  readonly color = model('');
  readonly texts = inject(TEXTS);

  readonly availableColors = [
    '#ff0000',
    '#663399',
    '#F5D76E',
    '#6C7A89',
    '#D2527F',
    '#87D37C',
    '#4183D7',
    '#34495E',
  ];

  private readonly popovers = inject(PopoverController);

  close() {
    return this.popovers.dismiss(this.color());
  }
}

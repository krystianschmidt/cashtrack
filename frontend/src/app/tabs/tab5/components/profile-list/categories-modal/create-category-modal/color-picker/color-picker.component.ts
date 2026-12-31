import { Component, inject, Input } from '@angular/core';
import { PopoverController } from '@ionic/angular';

@Component({
  selector: 'color-picker',
  templateUrl: './color-picker.component.html',
  styleUrls: ['./color-picker.component.scss'],
})
export class ColorPickerComponent {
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

  @Input() color = '';

  private readonly popovers = inject(PopoverController);

  close() {
    return this.popovers.dismiss(this.color);
  }
}

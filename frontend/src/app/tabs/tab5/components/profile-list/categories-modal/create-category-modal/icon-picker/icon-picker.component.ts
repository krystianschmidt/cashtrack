import { Component, inject, Input } from '@angular/core';
import { PopoverController } from '@ionic/angular';

@Component({
  selector: 'icon-picker',
  templateUrl: './icon-picker.component.html',
  styleUrls: ['./icon-picker.component.scss'],
})
export class IconPickerComponent {
  readonly availableIcons = [
    'cafe',
    'book',
    'gift',
    'ribbon',
    'car',
    'bus',
    'home',
    'bed',
    'desktop',
    'phone-portrait',
    'medkit',
    'construct',
    'school',
    'briefcase',
    'shirt',
    'paw',
    'flower',
    'cut',
    'musical-notes',
    'ticket',
    'planet',
  ];

  @Input() icon = '';
  @Input() color = '';

  private readonly popovers = inject(PopoverController);

  close() {
    return this.popovers.dismiss(this.icon);
  }
}

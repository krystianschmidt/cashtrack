import { Component, inject } from '@angular/core';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';

import { PlaceholderComponent } from '../placeholder/placeholder.component';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  imports: [IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonTitle, IonToolbar],
})
export class SettingsComponent {
  /** None of them has a function yet. */
  readonly pages = ['Currency', 'Language', 'Theme', 'Security', 'Notification', 'About', 'Help'];

  private readonly modals = inject(ModalController);

  async open(title: string) {
    const modal = await this.modals.create({ component: PlaceholderComponent, componentProps: { title } });
    await modal.present();
  }

  close() {
    return this.modals.dismiss();
  }
}

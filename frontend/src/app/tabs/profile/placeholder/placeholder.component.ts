import { Component, inject, input } from '@angular/core';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonText,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';

import { TEXTS } from '../../../texts/texts';

/** Stands in for pages that do not exist yet. */
@Component({
  selector: 'app-placeholder',
  templateUrl: './placeholder.component.html',
  imports: [IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonText, IonTitle, IonToolbar],
})
export class PlaceholderComponent {
  readonly title = input.required<string>();
  readonly texts = inject(TEXTS);

  private readonly modals = inject(ModalController);

  close() {
    return this.modals.dismiss();
  }
}

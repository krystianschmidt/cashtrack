import { Component, inject } from '@angular/core';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonList,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';

import { chooseLanguage, chosenLanguage, Language, TEXTS } from '../../../texts/texts';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  imports: [
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonList,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToolbar,
  ],
})
export class SettingsComponent {
  readonly language = chosenLanguage();
  readonly texts = inject(TEXTS);
  private readonly modals = inject(ModalController);

  changeLanguage(language: Language | null) {
    chooseLanguage(language);
    this.restart();
  }

  close() {
    return this.modals.dismiss();
  }

  /** The app reads the language when it starts. */
  restart() {
    location.reload();
  }
}

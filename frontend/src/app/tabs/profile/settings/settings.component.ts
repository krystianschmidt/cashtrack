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
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';

import { AuthenticationService } from '../../../services/authentication.service';
import { DialogService } from '../../../services/dialog.service';
import { chooseTheme, chosenTheme } from '../../../shared/theme';
import { chooseLanguage, chosenLanguage, Language, TEXTS } from '../../../texts/texts';
import { ChangePasswordComponent } from './change-password/change-password.component';
import { ReplaceRecoveryCodeComponent } from './replace-recovery-code/replace-recovery-code.component';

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
    IonLabel,
    IonList,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToolbar,
  ],
})
export class SettingsComponent {
  readonly language = chosenLanguage();
  readonly theme = chosenTheme();
  readonly changeTheme = chooseTheme;
  readonly texts = inject(TEXTS);
  private readonly authentication = inject(AuthenticationService);
  private readonly dialogs = inject(DialogService);
  private readonly modals = inject(ModalController);

  changeLanguage(language: Language | null) {
    chooseLanguage(language);
    this.restart();
  }

  changePassword() {
    return this.dialogs.open(ChangePasswordComponent, this.texts.security.changePassword);
  }

  replaceRecoveryCode() {
    return this.dialogs.open(ReplaceRecoveryCodeComponent, this.texts.security.newRecoveryCode);
  }

  async logOutOtherDevices() {
    if (await this.dialogs.confirm(this.texts.security.reallyLogOutOthers)) {
      await this.authentication.logOutOtherDevices();
      await this.dialogs.tell(this.texts.security.othersLoggedOut);
    }
  }

  close() {
    return this.modals.dismiss();
  }

  /** The app reads the language when it starts. */
  restart() {
    location.reload();
  }
}

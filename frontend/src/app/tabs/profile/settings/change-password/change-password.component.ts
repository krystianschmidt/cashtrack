import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonInputPasswordToggle,
  IonItem,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';

import { AuthenticationService } from '../../../../services/authentication.service';
import { DialogService } from '../../../../services/dialog.service';
import { TEXTS } from '../../../../texts/texts';

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  styleUrl: '../../../../authentication/sign-in-page.scss',
  imports: [
    FormsModule,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonInputPasswordToggle,
    IonItem,
    IonTitle,
    IonToolbar,
  ],
})
export class ChangePasswordComponent {
  private readonly authentication = inject(AuthenticationService);
  private readonly dialogs = inject(DialogService);
  private readonly modals = inject(ModalController);

  readonly texts = inject(TEXTS);
  readonly username = this.authentication.session().user?.username;
  readonly currentPassword = signal('');
  readonly newPassword = signal('');
  readonly busy = signal(false);

  async save() {
    this.busy.set(true);
    try {
      await this.authentication.changePassword(this.currentPassword(), this.newPassword());
      await this.close();
      await this.dialogs.tell(this.texts.security.passwordChanged);
    } finally {
      this.busy.set(false);
    }
  }

  close() {
    return this.modals.dismiss();
  }
}

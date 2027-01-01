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

import { RecoveryCodeComponent } from '../../../../authentication/recovery-code/recovery-code.component';
import { AuthenticationService } from '../../../../services/authentication.service';
import { TEXTS } from '../../../../texts/texts';

/** Asks for the password and then shows a new recovery code. */
@Component({
  selector: 'app-replace-recovery-code',
  templateUrl: './replace-recovery-code.component.html',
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
    RecoveryCodeComponent,
  ],
})
export class ReplaceRecoveryCodeComponent {
  private readonly authentication = inject(AuthenticationService);
  private readonly modals = inject(ModalController);

  readonly texts = inject(TEXTS);
  readonly username = this.authentication.session().user?.username;
  readonly password = signal('');
  readonly recoveryCode = signal('');
  readonly busy = signal(false);

  async send() {
    this.busy.set(true);
    try {
      this.recoveryCode.set(await this.authentication.createRecoveryCode(this.password()));
    } finally {
      this.busy.set(false);
    }
  }

  close() {
    return this.modals.dismiss();
  }
}

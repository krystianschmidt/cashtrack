import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonButton, IonContent, IonInput, IonItem, IonText } from '@ionic/angular';

import { QrCodeComponent } from '../qr-code/qr-code.component';
import { RecoveryCodeComponent } from '../recovery-code/recovery-code.component';
import { SignInPage } from '../sign-in-page';

/** Asks for a code of the authenticator app. Before the first one, it helps to set the app up. */
@Component({
  selector: 'app-second-step',
  templateUrl: './second-step.component.html',
  styleUrl: '../sign-in-page.scss',
  imports: [FormsModule, IonButton, IonContent, IonInput, IonItem, IonText, QrCodeComponent, RecoveryCodeComponent],
})
export class SecondStepComponent extends SignInPage {
  readonly session = this.authentication.session;
  readonly code = signal('');
  /** The user has lost the authenticator app and enters the recovery code instead. */
  readonly recovering = signal(false);

  async send() {
    const request = this.recovering()
      ? this.authentication.recover(this.code())
      : this.authentication.sendCode(this.code());
    const succeeded = await this.succeeds(request);
    this.code.set('');
    if (succeeded) {
      this.recovering.set(false);
      if (!this.session().recoveryCode) {
        await this.goOn();
      }
    }
  }

  switchCode() {
    this.recovering.update(recovering => !recovering);
    this.code.set('');
  }

  async cancel() {
    await this.authentication.logout();
    await this.goOn();
  }
}

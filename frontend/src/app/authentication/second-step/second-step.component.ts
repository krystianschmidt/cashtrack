import { Component } from '@angular/core';

import { SignInPage } from '../sign-in-page';

/** Asks for a code of the authenticator app. Before the first one, it helps to set the app up. */
@Component({
  selector: 'app-second-step',
  templateUrl: './second-step.component.html',
  styleUrls: ['../sign-in-page.scss'],
})
export class SecondStepComponent extends SignInPage {
  code = '';
  /** The user has lost the authenticator app and enters the recovery code instead. */
  recovering = false;

  get session() {
    return this.authentication.session;
  }

  async send() {
    const request = this.recovering ? this.authentication.recover(this.code) : this.authentication.sendCode(this.code);
    const succeeded = await this.succeeds(request);
    this.code = '';
    if (succeeded) {
      this.recovering = false;
      if (!this.session.recoveryCode) {
        await this.goOn();
      }
    }
  }

  async cancel() {
    await this.authentication.logout();
    await this.goOn();
  }
}

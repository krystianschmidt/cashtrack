import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { Registration } from '../../models/session';
import { SignInPage } from '../sign-in-page';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['../sign-in-page.scss'],
})
export class RegisterComponent extends SignInPage {
  /** Invitation links have the code behind a #, because browsers do not send this part to the server. */
  registration: Registration = {
    invitation: inject(ActivatedRoute).snapshot.fragment ?? '',
    name: '',
    username: '',
    password: '',
  };
  showPassword = false;

  async register() {
    if (await this.succeeds(this.authentication.register(this.registration))) {
      await this.goOn();
    }
  }
}

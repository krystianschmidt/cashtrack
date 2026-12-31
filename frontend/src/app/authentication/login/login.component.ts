import { Component } from '@angular/core';

import { SignInPage } from '../sign-in-page';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['../sign-in-page.scss'],
})
export class LoginComponent extends SignInPage {
  username = '';
  password = '';
  showPassword = false;

  async login() {
    if (await this.succeeds(this.authentication.login(this.username, this.password))) {
      await this.goOn();
    }
  }
}

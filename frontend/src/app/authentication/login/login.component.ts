import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonInput,
  IonInputPasswordToggle,
  IonItem,
  IonRouterLinkWithHref,
  IonText,
} from '@ionic/angular';

import { SignInPage } from '../sign-in-page';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: '../sign-in-page.scss',
  imports: [
    FormsModule,
    IonButton,
    IonContent,
    IonInput,
    IonInputPasswordToggle,
    IonItem,
    IonRouterLinkWithHref,
    IonText,
    RouterLink,
  ],
})
export class LoginComponent extends SignInPage {
  readonly username = signal('');
  readonly password = signal('');

  async login() {
    if (await this.succeeds(this.authentication.login(this.username(), this.password()))) {
      await this.goOn();
    }
  }
}

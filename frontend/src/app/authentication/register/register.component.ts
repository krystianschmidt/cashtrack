import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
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
  selector: 'app-register',
  templateUrl: './register.component.html',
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
export class RegisterComponent extends SignInPage {
  /** Invitation links have the code behind a #, because browsers do not send this part to the server. */
  readonly invitation = signal(inject(ActivatedRoute).snapshot.fragment ?? '');
  readonly name = signal('');
  readonly username = signal('');
  readonly password = signal('');

  async register() {
    const request = this.authentication.register({
      invitation: this.invitation(),
      name: this.name(),
      username: this.username(),
      password: this.password(),
    });
    if (await this.succeeds(request)) {
      await this.goOn();
    }
  }
}

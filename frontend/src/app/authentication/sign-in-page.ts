import { Directive, inject } from '@angular/core';
import { NavController } from '@ionic/angular';

import { Session } from '../models/session';
import { AuthenticationService } from '../services/authentication.service';
import { errorMessage } from '../services/error.interceptor';

/** What the pages of the sign-in have in common. */
@Directive()
export abstract class SignInPage {
  busy = false;
  error = '';

  protected readonly authentication = inject(AuthenticationService);
  private readonly navigation = inject(NavController);

  /** Waits for the answer of the API. The result tells whether it was positive. */
  protected async succeeds(request: Promise<Session>): Promise<boolean> {
    this.busy = true;
    this.error = '';
    try {
      await request;
      return true;
    } catch (error) {
      this.error = errorMessage(error);
      return false;
    } finally {
      this.busy = false;
    }
  }

  /** Opens the page of the next step or, after the last one, the app. */
  protected goOn(): Promise<boolean> {
    return this.navigation.navigateRoot(this.authentication.page);
  }
}

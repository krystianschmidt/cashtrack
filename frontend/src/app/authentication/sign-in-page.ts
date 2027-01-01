import { Directive, inject, signal } from '@angular/core';
import { NavController } from '@ionic/angular';

import { Session } from '../models/session';
import { AuthenticationService } from '../services/authentication.service';
import { errorMessage } from '../services/error.interceptor';
import { TEXTS } from '../texts/texts';

/** What the pages of the sign-in have in common. */
@Directive()
export abstract class SignInPage {
  readonly busy = signal(false);
  readonly error = signal('');
  readonly texts = inject(TEXTS);

  protected readonly authentication = inject(AuthenticationService);
  private readonly navigation = inject(NavController);

  /** Waits for the answer of the API. The result tells whether it was positive. */
  protected async succeeds(request: Promise<Session>): Promise<boolean> {
    this.busy.set(true);
    this.error.set('');
    try {
      await request;
      return true;
    } catch (error) {
      this.error.set(errorMessage(error, this.texts));
      return false;
    } finally {
      this.busy.set(false);
    }
  }

  /** Opens the page of the next step or, after the last one, the app. */
  protected goOn(): Promise<boolean> {
    return this.navigation.navigateRoot(this.authentication.page());
  }
}

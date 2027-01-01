import { HttpContextToken, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { ModalController, NavController } from '@ionic/angular';
import { tap } from 'rxjs';

import { Texts } from '../texts/en';
import { TEXTS } from '../texts/texts';
import { AuthenticationService } from './authentication.service';
import { DialogService } from './dialog.service';

/** For requests that need no message, because the page shows that its data is missing. */
export const ERROR_IS_VISIBLE = new HttpContextToken(() => false);

/** The API explains errors that the user can do something about. */
export function errorMessage(error: unknown, texts: Texts): string {
  if (error instanceof HttpErrorResponse && error.error?.detail) {
    return error.error.detail;
  }
  return error instanceof HttpErrorResponse && error.status === 401 ? texts.errors.signedOut : texts.errors.noAnswer;
}

/** Tells the user about errors. The pages of the sign-in do that themselves. */
export const errorInterceptor: HttpInterceptorFn = (request, next) => {
  if (request.url.startsWith('/api/auth/') && request.url !== '/api/auth/logout') {
    return next(request);
  }
  const authentication = inject(AuthenticationService);
  const dialogs = inject(DialogService);
  const modals = inject(ModalController);
  const navigation = inject(NavController);
  const texts = inject(TEXTS);
  return next(request).pipe(tap({
    error: async (error: HttpErrorResponse) => {
      if (error.status !== 401) {
        if (!request.context.get(ERROR_IS_VISIBLE)) {
          await dialogs.tell(errorMessage(error, texts), 'danger');
        }
      } else if (authentication.session().step === 'DONE') { // otherwise, another request has noticed it first
        authentication.session.set({ step: 'PASSWORD' });
        await dialogs.tell(errorMessage(error, texts), 'danger');
        await authentication.load().catch(() => {});
        while (await modals.getTop() && await modals.dismiss()) {
          // Dialogs would hide the login page
        }
        await navigation.navigateRoot(authentication.page());
      }
    },
  }));
};

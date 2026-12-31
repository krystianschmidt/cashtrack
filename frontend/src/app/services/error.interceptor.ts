import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { ModalController, NavController, ToastController } from '@ionic/angular';
import { tap } from 'rxjs';

import { AuthenticationService } from './authentication.service';

/** The API explains errors that the user can do something about. */
export function errorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse && error.error?.detail) {
    return error.error.detail;
  }
  return error instanceof HttpErrorResponse && error.status === 401
    ? 'Please log in again.'
    : 'The server does not answer properly. Please try again later.';
}

/** Tells the user about errors. The pages of the sign-in do that themselves. */
export const errorInterceptor: HttpInterceptorFn = (request, next) => {
  if (request.url.startsWith('/api/auth/') && request.url !== '/api/auth/logout') {
    return next(request);
  }
  const authentication = inject(AuthenticationService);
  const modals = inject(ModalController);
  const navigation = inject(NavController);
  const toasts = inject(ToastController);
  return next(request).pipe(tap({
    error: async (error: HttpErrorResponse) => {
      const toast = await toasts.create({ message: errorMessage(error), color: 'danger', duration: 5000 });
      await toast.present();
      if (error.status === 401) {
        await authentication.load().catch(() => {});
        while (await modals.getTop() && await modals.dismiss()) {
          // Dialogs would hide the login page
        }
        await navigation.navigateRoot(authentication.page());
      }
    },
  }));
};

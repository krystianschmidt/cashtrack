import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  DOCUMENT,
  ErrorHandler,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { PreloadAllModules, provideRouter, RouteReuseStrategy, withPreloading } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular';

import { routes } from './app.routes';
import { AuthenticationService } from './services/authentication.service';
import { errorInterceptor } from './services/error.interceptor';
import { languageInterceptor } from './services/language.interceptor';
import { UnexpectedErrorHandler } from './services/unexpected-error-handler';
import { LANGUAGE, provideFormats, TEXTS } from './texts/texts';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: ErrorHandler, useExisting: UnexpectedErrorHandler },
    provideHttpClient(withInterceptors([languageInterceptor, errorInterceptor])),
    provideRouter(routes, withPreloading(PreloadAllModules)),
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular({
      useSetInputAPI: true, // otherwise, dialogs could not have signals as inputs
      animated: !matchMedia('(prefers-reduced-motion: reduce)').matches,
    }),
    provideFormats(),
    provideAppInitializer(() => {
      const document = inject(DOCUMENT);
      document.documentElement.lang = inject(LANGUAGE);
      document.querySelector('.waiting')!.textContent = inject(TEXTS).signIn.waiting;
      return inject(AuthenticationService).start();
    }),
  ],
};

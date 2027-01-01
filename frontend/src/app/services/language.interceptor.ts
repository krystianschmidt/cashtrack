import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { LANGUAGE } from '../texts/texts';

/** The API explains errors in the language of the app, which can be another one than that of the browser. */
export const languageInterceptor: HttpInterceptorFn = (request, next) =>
  next(request.clone({ setHeaders: { 'Accept-Language': inject(LANGUAGE) } }));

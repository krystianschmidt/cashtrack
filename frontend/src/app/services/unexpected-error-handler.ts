import { HttpErrorResponse } from '@angular/common/http';
import { ErrorHandler, Service } from '@angular/core';

/** Writes errors to the console of the browser, except for failed requests, because the user already knows about them. */
@Service()
export class UnexpectedErrorHandler extends ErrorHandler {
  override handleError(error: unknown) {
    if (!(error instanceof HttpErrorResponse)) {
      super.handleError(error);
    }
  }
}

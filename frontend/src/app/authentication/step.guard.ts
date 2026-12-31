import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { Step } from '../models/session';
import { AuthenticationService } from '../services/authentication.service';

/** Opens a page only in certain steps of the sign-in and otherwise leads to the page of the current step. */
export function onlyIn(...steps: Step[]): CanActivateFn {
  return () => {
    const authentication = inject(AuthenticationService);
    return steps.includes(authentication.session().step) || inject(Router).parseUrl(authentication.page());
  };
}

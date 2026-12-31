import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

import { Step } from '../models/session';
import { AuthenticationService } from '../services/authentication.service';
import { onlyIn } from './step.guard';

describe('onlyIn', () => {
  function answer(current: Step, ...allowed: Step[]) {
    TestBed.inject(AuthenticationService).session.set({ step: current });
    return TestBed.runInInjectionContext(() =>
      onlyIn(...allowed)({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));
  }

  it('should open the page in the right step', () => {
    expect(answer('TOTP', 'TOTP_SETUP', 'TOTP')).toBe(true);
  });

  it('should lead to the page of the current step', () => {
    expect(String(answer('PASSWORD', 'DONE'))).toBe('/auth/login');
    expect(String(answer('TOTP', 'DONE'))).toBe('/auth/second-step');
    expect(String(answer('DONE', 'PASSWORD'))).toBe('/');
  });
});

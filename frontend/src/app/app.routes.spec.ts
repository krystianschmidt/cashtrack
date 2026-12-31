import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { routes } from './app.routes';
import { Step } from './models/session';
import { AuthenticationService } from './services/authentication.service';

describe('Routes', () => {
  async function open(url: string, step: Step): Promise<string> {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    TestBed.inject(AuthenticationService).session.set({ step });
    const router = TestBed.inject(Router);
    await router.navigateByUrl(url);
    return router.url;
  }

  for (const page of ['/tabs/home', '/tabs/transactions', '/tabs/budget', '/tabs/profile']) {
    it(`should open ${page} only after the sign-in`, async () => {
      expect(await open(page, 'DONE')).toBe(page);
      TestBed.resetTestingModule();
      expect(await open(page, 'PASSWORD')).toBe('/auth/login');
    });
  }

  it('should start with the home page', async () => {
    expect(await open('/', 'DONE')).toBe('/tabs/home');
  });

  it('should lead from unknown paths to the right page', async () => {
    expect(await open('/unknown', 'DONE')).toBe('/tabs/home');
    TestBed.resetTestingModule();
    expect(await open('/unknown', 'TOTP')).toBe('/auth/second-step');
  });
});

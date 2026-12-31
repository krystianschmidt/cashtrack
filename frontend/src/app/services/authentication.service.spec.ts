import { HttpTestingController } from '@angular/common/http/testing';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';

import { AuthenticationService } from './authentication.service';

describe('AuthenticationService', () => {
  let authentication: AuthenticationService;
  let api: HttpTestingController;

  beforeEach(() => {
    authentication = TestBed.inject(AuthenticationService);
    api = TestBed.inject(HttpTestingController);
  });

  afterEach(() => api.verify());

  it('should start with the login', () => {
    expect(authentication.session.step).toBe('PASSWORD');
    expect(authentication.page).toBe('/auth/login');
  });

  it('should wait at the start until the server answers', fakeAsync(() => {
    authentication.start();
    api.expectOne('/api/auth/session').flush(null, { status: 502, statusText: 'Bad Gateway' });
    api.expectNone('/api/auth/session');
    tick(3000);
    api.expectOne('/api/auth/session').error(new ProgressEvent('error'));
    tick(3000);
    api.expectOne('/api/auth/session').flush({ step: 'DONE' });
    tick();

    expect(authentication.session.step).toBe('DONE');
  }));

  it('should go on step by step', fakeAsync(() => {
    authentication.login('jane', 'secret');
    const request = api.expectOne({ method: 'POST', url: '/api/auth/login' });
    expect(request.request.body).toEqual({ username: 'jane', password: 'secret' });
    request.flush({ step: 'TOTP' });
    tick();
    expect(authentication.page).toBe('/auth/second-step');

    authentication.sendCode('123456');
    api.expectOne('/api/auth/totp').flush({ step: 'DONE' });
    tick();
    expect(authentication.page).toBe('/');
  }));

  it('should ask for the session after the logout, because the next login needs a new CSRF token', fakeAsync(() => {
    authentication.session = { step: 'DONE' };
    authentication.logout();
    api.expectOne({ method: 'POST', url: '/api/auth/logout' }).flush(null);
    tick();
    api.expectOne({ method: 'GET', url: '/api/auth/session' }).flush({ step: 'PASSWORD' });
    tick();

    expect(authentication.session.step).toBe('PASSWORD');
  }));
});

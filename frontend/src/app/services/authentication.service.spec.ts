import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { AuthenticationService } from './authentication.service';

describe('AuthenticationService', () => {
  let authentication: AuthenticationService;
  let api: HttpTestingController;

  beforeEach(() => {
    authentication = TestBed.inject(AuthenticationService);
    api = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    vi.useRealTimers();
    api.verify();
  });

  it('should start with the login', () => {
    expect(authentication.session().step).toBe('PASSWORD');
    expect(authentication.page()).toBe('/auth/login');
  });

  it('should wait at the start until the server answers', async () => {
    vi.useFakeTimers();
    const start = authentication.start();
    api.expectOne('/api/auth/session').flush(null, { status: 502, statusText: 'Bad Gateway' });
    api.expectNone('/api/auth/session');
    vi.advanceTimersByTime(3000);
    api.expectOne('/api/auth/session').error(new ProgressEvent('error'));
    vi.advanceTimersByTime(3000);
    api.expectOne('/api/auth/session').flush({ step: 'DONE' });
    await start;

    expect(authentication.session().step).toBe('DONE');
  });

  it('should go on step by step', async () => {
    const login = authentication.login('jane', 'secret');
    const call = api.expectOne({ method: 'POST', url: '/api/auth/login' });
    expect(call.request.body).toEqual({ username: 'jane', password: 'secret' });
    call.flush({ step: 'TOTP' });
    await login;
    expect(authentication.page()).toBe('/auth/second-step');

    const code = authentication.sendCode('123456');
    api.expectOne('/api/auth/totp').flush({ step: 'DONE' });
    await code;
    expect(authentication.page()).toBe('/');
  });

  it('should ask for the session after the logout, because the next login needs a new CSRF token', async () => {
    authentication.session.set({ step: 'DONE' });
    const logout = authentication.logout();
    api.expectOne({ method: 'POST', url: '/api/auth/logout' }).flush(null);
    await vi.waitFor(() =>
      api.expectOne({ method: 'GET', url: '/api/auth/session' }).flush({ step: 'PASSWORD' }));
    await logout;

    expect(authentication.session().step).toBe('PASSWORD');
  });
});

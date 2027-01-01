import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { firstValueFrom, Observable, retry } from 'rxjs';

import { Invitation, Registration, Session, Step } from '../models/session';

const PAGES: Record<Step, string> = {
  PASSWORD: '/auth/login',
  TOTP_SETUP: '/auth/second-step',
  TOTP: '/auth/second-step',
  DONE: '/',
};

@Service()
export class AuthenticationService {
  readonly session = signal<Session>({ step: 'PASSWORD' });
  /** The page for the current step of the sign-in. */
  readonly page = computed(() => PAGES[this.session().step]);

  private readonly http = inject(HttpClient);

  /** Loads the session for the first time. If the server does not answer, for example during an update, it waits. */
  start(): Promise<Session> {
    return this.update(this.http.get<Session>('/api/auth/session').pipe(retry({ delay: 3000 })));
  }

  /** Finds out who is signed in. The answer also brings the CSRF cookie that every change needs. */
  load(): Promise<Session> {
    return this.update(this.http.get<Session>('/api/auth/session'));
  }

  login(username: string, password: string): Promise<Session> {
    return this.update(this.http.post<Session>('/api/auth/login', { username, password }));
  }

  register(registration: Registration): Promise<Session> {
    return this.update(this.http.post<Session>('/api/auth/register', registration));
  }

  /** Sends a code of the authenticator app. */
  sendCode(code: string): Promise<Session> {
    return this.update(this.http.post<Session>('/api/auth/totp', { code }));
  }

  /** Replaces a lost authenticator app. */
  recover(code: string): Promise<Session> {
    return this.update(this.http.post<Session>('/api/auth/recovery', { code }));
  }

  async logout(): Promise<void> {
    await firstValueFrom(this.http.post('/api/auth/logout', null));
    await this.load();
  }

  /** Signs out all other devices as well. */
  changePassword(currentPassword: string, newPassword: string): Promise<unknown> {
    return firstValueFrom(this.http.put('/api/account/password', { currentPassword, newPassword }));
  }

  /** The previous recovery code does not work any more then. */
  async createRecoveryCode(password: string): Promise<string> {
    const request = this.http.post<{ recoveryCode: string }>('/api/account/recovery-code', { password });
    return (await firstValueFrom(request)).recoveryCode;
  }

  logOutOtherDevices(): Promise<unknown> {
    return firstValueFrom(this.http.delete('/api/account/other-sessions'));
  }

  invite(): Promise<Invitation> {
    return firstValueFrom(this.http.post<Invitation>('/api/invitations', null));
  }

  private async update(request: Observable<Session>): Promise<Session> {
    const session = await firstValueFrom(request);
    this.session.set(session);
    return session;
  }
}

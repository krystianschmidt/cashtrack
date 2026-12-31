import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, Observable, retry } from 'rxjs';

import { Invitation, Registration, Session, Step } from '../models/session';

const PAGES: Record<Step, string> = {
  PASSWORD: '/auth/login',
  TOTP_SETUP: '/auth/second-step',
  TOTP: '/auth/second-step',
  DONE: '/',
};

@Injectable({ providedIn: 'root' })
export class AuthenticationService {
  session: Session = { step: 'PASSWORD' };

  private readonly http = inject(HttpClient);

  /** The page for the current step of the sign-in. */
  get page(): string {
    return PAGES[this.session.step];
  }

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

  invite(): Promise<Invitation> {
    return firstValueFrom(this.http.post<Invitation>('/api/invitations', null));
  }

  private async update(request: Observable<Session>): Promise<Session> {
    this.session = await firstValueFrom(request);
    return this.session;
  }
}

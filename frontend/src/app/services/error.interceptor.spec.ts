import {
  HttpClient,
  HttpContext,
  HttpErrorResponse,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ModalController, NavController, ToastController } from '@ionic/angular';

import { en } from '../texts/en';
import { AuthenticationService } from './authentication.service';
import { ERROR_IS_VISIBLE, errorInterceptor, errorMessage } from './error.interceptor';

describe('errorInterceptor', () => {
  const unauthorized = { status: 401, statusText: 'Unauthorized' };
  const modals = { getTop: vi.fn(), dismiss: vi.fn() };
  const navigation = { navigateRoot: vi.fn() };
  const toast = { present: vi.fn() };
  const toasts = { create: vi.fn() };
  let http: HttpClient;
  let api: HttpTestingController;

  beforeEach(() => {
    vi.resetAllMocks();
    toasts.create.mockResolvedValue(toast);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        { provide: ModalController, useValue: modals },
        { provide: NavController, useValue: navigation },
        { provide: ToastController, useValue: toasts },
      ],
    });
    http = TestBed.inject(HttpClient);
    api = TestBed.inject(HttpTestingController);
  });

  it('should show the explanation of the API', async () => {
    const failed = vi.fn();
    http.delete('/api/categories/1').subscribe({ error: failed });
    api.expectOne('/api/categories/1')
      .flush({ detail: 'This category still has transactions.' }, { status: 409, statusText: 'Conflict' });
    await vi.waitFor(() => expect(toast.present).toHaveBeenCalled());

    expect(toasts.create).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ message: 'This category still has transactions.' }));
    expect(failed).toHaveBeenCalled();
    expect(navigation.navigateRoot).not.toHaveBeenCalled();
  });

  it('should close the dialogs and open the login when the session has ended', async () => {
    modals.getTop.mockResolvedValueOnce({}).mockResolvedValueOnce(undefined);
    modals.dismiss.mockResolvedValue(true);
    TestBed.inject(AuthenticationService).session.set({ step: 'DONE' });
    for (const url of ['/api/categories', '/api/transactions']) {
      http.get(url).subscribe({ error: () => {} });
    }
    for (const request of api.match(() => true)) {
      request.flush(null, unauthorized);
    }
    await vi.waitFor(() => api.expectOne('/api/auth/session').flush({ step: 'PASSWORD' }));
    await vi.waitFor(() => expect(navigation.navigateRoot).toHaveBeenCalledExactlyOnceWith('/auth/login'));

    expect(modals.dismiss).toHaveBeenCalledTimes(1);
    expect(toasts.create).toHaveBeenCalledTimes(1);
  });

  it('should be quiet if the page shows the error', () => {
    const failed = vi.fn();
    const context = new HttpContext().set(ERROR_IS_VISIBLE, true);
    http.get('/api/categories', { context }).subscribe({ error: failed });
    api.expectOne('/api/categories').flush(null, { status: 502, statusText: 'Bad Gateway' });

    expect(failed).toHaveBeenCalled();
    expect(toasts.create).not.toHaveBeenCalled();
  });

  it('should leave the errors of the sign-in to its pages', () => {
    const failed = vi.fn();
    http.post('/api/auth/login', {}).subscribe({ error: failed });
    api.expectOne('/api/auth/login').flush(null, unauthorized);

    expect(failed).toHaveBeenCalled();
    expect(toasts.create).not.toHaveBeenCalled();
  });
});

describe('errorMessage', () => {
  it('should have a text for errors without an explanation', () => {
    expect(errorMessage(new HttpErrorResponse({ status: 0 }), en)).toContain('does not answer');
    expect(errorMessage(new HttpErrorResponse({ status: 401 }), en)).toBe('Please log in again.');
  });
});

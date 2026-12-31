import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ModalController, NavController, ToastController } from '@ionic/angular';

import { errorInterceptor, errorMessage } from './error.interceptor';

describe('errorInterceptor', () => {
  const unauthorized = { status: 401, statusText: 'Unauthorized' };
  let modals: jasmine.SpyObj<ModalController>;
  let navigation: jasmine.SpyObj<NavController>;
  let toasts: jasmine.SpyObj<ToastController>;
  let http: HttpClient;
  let api: HttpTestingController;

  beforeEach(() => {
    modals = jasmine.createSpyObj('ModalController', ['getTop', 'dismiss']);
    navigation = jasmine.createSpyObj('NavController', ['navigateRoot']);
    toasts = jasmine.createSpyObj('ToastController', ['create']);
    toasts.create.and.resolveTo(jasmine.createSpyObj('toast', ['present']));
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

  it('should show the explanation of the API', fakeAsync(() => {
    const failed = jasmine.createSpy();
    http.delete('/api/categories/1').subscribe({ error: failed });
    api.expectOne('/api/categories/1')
      .flush({ detail: 'This category still has transactions.' }, { status: 409, statusText: 'Conflict' });
    tick();

    expect(toasts.create).toHaveBeenCalledOnceWith(
      jasmine.objectContaining({ message: 'This category still has transactions.' }));
    expect(failed).toHaveBeenCalled();
    expect(navigation.navigateRoot).not.toHaveBeenCalled();
  }));

  it('should close the dialogs and open the login when the session has ended', fakeAsync(() => {
    modals.getTop.and.returnValues(Promise.resolve({} as HTMLIonModalElement), Promise.resolve(undefined));
    modals.dismiss.and.resolveTo(true);
    http.get('/api/categories').subscribe({ error: () => {} });
    api.expectOne('/api/categories').flush(null, unauthorized);
    tick();
    api.expectOne('/api/auth/session').flush({ step: 'PASSWORD' });
    tick();

    expect(modals.dismiss).toHaveBeenCalledTimes(1);
    expect(navigation.navigateRoot).toHaveBeenCalledOnceWith('/auth/login');
  }));

  it('should leave the errors of the sign-in to its pages', fakeAsync(() => {
    http.post('/api/auth/login', {}).subscribe({ error: () => {} });
    api.expectOne('/api/auth/login').flush(null, unauthorized);
    tick();

    expect(toasts.create).not.toHaveBeenCalled();
    expect(navigation.navigateRoot).not.toHaveBeenCalled();
  }));
});

describe('errorMessage', () => {
  it('should have a text for errors without an explanation', () => {
    expect(errorMessage(new HttpErrorResponse({ status: 0 }))).toContain('does not answer');
    expect(errorMessage(new HttpErrorResponse({ status: 401 }))).toBe('Please log in again.');
  });
});

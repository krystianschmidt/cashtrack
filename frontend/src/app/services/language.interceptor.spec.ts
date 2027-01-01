import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { LANGUAGE } from '../texts/texts';
import { languageInterceptor } from './language.interceptor';

describe('languageInterceptor', () => {
  it('should ask for messages in the language of the app', () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([languageInterceptor])),
        provideHttpClientTesting(),
        { provide: LANGUAGE, useValue: 'de' },
      ],
    });
    TestBed.inject(HttpClient).get('/api/categories').subscribe();

    const { request } = TestBed.inject(HttpTestingController).expectOne('/api/categories');
    expect(request.headers.get('Accept-Language')).toBe('de');
  });
});

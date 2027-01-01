import { TestBed } from '@angular/core/testing';

import { chooseLanguage, chosenLanguage, LANGUAGE, TEXTS } from './texts';

describe('Texts', () => {
  const browserLanguages = vi.spyOn(navigator, 'languages', 'get');

  afterEach(() => localStorage.clear());

  it('should be in the first language of the browser that is available', () => {
    for (const [languages, expected] of [
      [['de-AT', 'en'], 'de'],
      [['en-GB', 'de'], 'en'],
      [['fr', 'de'], 'de'],
      [['fr'], 'en'],
      [[], 'en'],
    ] as const) {
      TestBed.resetTestingModule();
      browserLanguages.mockReturnValue(languages);
      expect(TestBed.inject(LANGUAGE), `${languages}`).toBe(expected);
    }
  });

  it('should be in the language that the user has chosen', () => {
    browserLanguages.mockReturnValue(['en-US']);
    chooseLanguage('de');
    expect(chosenLanguage()).toBe('de');
    expect(TestBed.inject(TEXTS).signIn.welcome).toBe('Willkommen!');

    TestBed.resetTestingModule();
    chooseLanguage(null);
    expect(chosenLanguage()).toBeNull();
    expect(TestBed.inject(TEXTS).signIn.welcome).toBe('Welcome!');
  });

  it('should ignore a stored language that does not exist', () => {
    browserLanguages.mockReturnValue(['en-US']);
    for (const stored of ['fr', 'toString', '']) {
      localStorage.setItem('language', stored);
      expect(chosenLanguage(), stored).toBeNull();
    }
  });
});

import { registerLocaleData } from '@angular/common';
import germanFormats from '@angular/common/locales/de';
import { DEFAULT_CURRENCY_CODE, inject, InjectionToken, LOCALE_ID, Provider } from '@angular/core';

import { de } from './de';
import { en, Texts } from './en';

const TRANSLATIONS = { de, en };
const STORAGE_KEY = 'language';

export type Language = keyof typeof TRANSLATIONS;

/** What the user has chosen on this device. */
export function chosenLanguage(): Language | null {
  const language = localStorage.getItem(STORAGE_KEY);
  return isLanguage(language) ? language : null;
}

/** With null, the app follows the browser. It only changes its language when it starts. */
export function chooseLanguage(language: Language | null) {
  if (language) {
    localStorage.setItem(STORAGE_KEY, language);
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

function isLanguage(text: string | null): text is Language {
  return text !== null && Object.hasOwn(TRANSLATIONS, text);
}

export const LANGUAGE = new InjectionToken<Language>('language', {
  factory: () => chosenLanguage() ?? navigator.languages.map(tag => tag.split('-')[0]).find(isLanguage) ?? 'en',
});

export const TEXTS = new InjectionToken<Texts>('texts', { factory: () => TRANSLATIONS[inject(LANGUAGE)] });

/** Lets the pipes of Angular write dates and amounts in the language of the texts. */
export function provideFormats(): Provider[] {
  registerLocaleData(germanFormats);
  return [
    { provide: LOCALE_ID, useExisting: LANGUAGE },
    { provide: DEFAULT_CURRENCY_CODE, useValue: 'EUR' },
  ];
}

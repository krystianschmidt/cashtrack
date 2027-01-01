import { ComponentFixture, TestBed } from '@angular/core/testing';

import { chosenLanguage } from '../../../texts/texts';
import { SettingsComponent } from './settings.component';

describe('SettingsComponent', () => {
  let fixture: ComponentFixture<SettingsComponent>;

  beforeEach(async () => {
    fixture = TestBed.createComponent(SettingsComponent);
    await fixture.whenStable();
  });

  afterEach(() => localStorage.clear());

  it('should start again in the selected language', () => {
    const restart = vi.spyOn(fixture.componentInstance, 'restart').mockReturnValue();
    const select: HTMLIonSelectElement = fixture.nativeElement.querySelector('ion-select');
    expect(select.value).toBeNull();

    for (const language of ['de', null]) {
      select.dispatchEvent(new CustomEvent('ionChange', { detail: { value: language } }));
      expect(chosenLanguage()).toBe(language);
      expect(restart).toHaveBeenCalledOnce();
      restart.mockClear();
    }
  });
});

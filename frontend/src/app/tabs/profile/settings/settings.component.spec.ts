import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogService } from '../../../services/dialog.service';
import { chooseTheme, chosenTheme } from '../../../shared/theme';
import { chosenLanguage } from '../../../texts/texts';
import { SettingsComponent } from './settings.component';

describe('SettingsComponent', () => {
  const dialogs = { confirm: vi.fn(), tell: vi.fn() };
  let fixture: ComponentFixture<SettingsComponent>;
  let language: HTMLIonSelectElement;
  let theme: HTMLIonSelectElement;
  let api: HttpTestingController;

  beforeEach(async () => {
    vi.resetAllMocks();
    TestBed.configureTestingModule({ providers: [{ provide: DialogService, useValue: dialogs }] });
    api = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(SettingsComponent);
    await fixture.whenStable();
    [language, theme] = fixture.nativeElement.querySelectorAll('ion-select');
  });

  afterEach(() => {
    localStorage.clear();
    chooseTheme(null);
  });

  function select(element: HTMLIonSelectElement, value: string | null) {
    element.dispatchEvent(new CustomEvent('ionChange', { detail: { value } }));
  }

  it('should start again in the selected language', () => {
    const restart = vi.spyOn(fixture.componentInstance, 'restart').mockReturnValue();
    expect(language.value).toBeNull();

    for (const value of ['de', null]) {
      select(language, value);
      expect(chosenLanguage()).toBe(value);
      expect(restart).toHaveBeenCalledOnce();
      restart.mockClear();
    }
  });

  it('should use the selected theme at once', () => {
    expect(theme.value).toBeNull();

    for (const value of ['dark', null]) {
      select(theme, value);
      expect(chosenTheme()).toBe(value);
      expect(document.documentElement.classList.contains('ion-palette-dark')).toBe(value === 'dark');
    }
  });

  it('should log out the other devices after a confirmation', async () => {
    dialogs.confirm.mockResolvedValueOnce(false);
    await fixture.componentInstance.logOutOtherDevices();
    api.expectNone('/api/account/other-sessions');

    dialogs.confirm.mockResolvedValueOnce(true);
    const loggingOut = fixture.componentInstance.logOutOtherDevices();
    await vi.waitFor(() => api.expectOne({ method: 'DELETE', url: '/api/account/other-sessions' }).flush(null));
    await loggingOut;
    expect(dialogs.tell).toHaveBeenCalledExactlyOnceWith('All other devices are logged out.');
  });
});

import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavController } from '@ionic/angular';
import { MockInstance } from 'vitest';

import { Session } from '../../models/session';
import { AuthenticationService } from '../../services/authentication.service';
import { SecondStepComponent } from './second-step.component';

describe('SecondStepComponent', () => {
  let component: SecondStepComponent;
  let fixture: ComponentFixture<SecondStepComponent>;
  let api: HttpTestingController;
  let navigateRoot: MockInstance;

  beforeEach(() => {
    api = TestBed.inject(HttpTestingController);
    navigateRoot = vi.spyOn(TestBed.inject(NavController), 'navigateRoot').mockResolvedValue(true);
  });

  async function open(session: Session) {
    TestBed.inject(AuthenticationService).session.set(session);
    fixture = TestBed.createComponent(SecondStepComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  }

  const text = () => fixture.nativeElement.textContent;

  it('should help to set up the app and show the recovery code before it goes on', async () => {
    await open({ step: 'TOTP_SETUP', setup: { key: 'ABCDEFGH', uri: 'otpauth://totp/cashtrack' } });
    expect(fixture.nativeElement.querySelector('app-qr-code path')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('a').href).toBe('otpauth://totp/cashtrack');
    expect(text()).toContain('ABCDEFGH');

    component.code.set('123456');
    const sending = component.send();
    const call = api.expectOne('/api/auth/totp');
    expect(call.request.body).toEqual({ code: '123456' });
    call.flush({ step: 'DONE', recoveryCode: 'ABCD-EFGH-IJKL-MNOP' });
    await sending;
    await fixture.whenStable();

    expect(text()).toContain('ABCD-EFGH-IJKL-MNOP');
    expect(navigateRoot).not.toHaveBeenCalled();
  });

  it('should open the app after the right code', async () => {
    await open({ step: 'TOTP' });
    const sending = component.send();
    api.expectOne('/api/auth/totp').flush({ step: 'DONE' });
    await sending;

    expect(navigateRoot).toHaveBeenCalledExactlyOnceWith('/');
  });

  it('should ask again after a wrong code', async () => {
    await open({ step: 'TOTP' });
    component.code.set('000000');
    const sending = component.send();
    api.expectOne('/api/auth/totp')
      .flush({ detail: 'This code is wrong.' }, { status: 401, statusText: 'Unauthorized' });
    await sending;
    await fixture.whenStable();

    expect(text()).toContain('This code is wrong.');
    expect(component.code()).toBe('');
    expect(navigateRoot).not.toHaveBeenCalled();
  });

  it('should replace a lost app with the recovery code', async () => {
    await open({ step: 'TOTP' });
    component.switchCode();
    await fixture.whenStable();
    expect(text()).toContain('Lost your authenticator app?');

    component.code.set('ABCD-EFGH-IJKL-MNOP');
    const sending = component.send();
    const call = api.expectOne('/api/auth/recovery');
    expect(call.request.body).toEqual({ code: 'ABCD-EFGH-IJKL-MNOP' });
    call.flush({ step: 'TOTP_SETUP', setup: { key: 'NEWKEY', uri: 'otpauth://totp/cashtrack' } });
    await sending;
    await fixture.whenStable();

    expect(component.recovering()).toBe(false);
    expect(text()).toContain('NEWKEY');
  });
});

import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { IonicModule, NavController } from '@ionic/angular';

import { Session } from '../../models/session';
import { AuthenticationService } from '../../services/authentication.service';
import { AuthenticationModule } from '../authentication.module';
import { SecondStepComponent } from './second-step.component';

describe('SecondStepComponent', () => {
  let component: SecondStepComponent;
  let fixture: ComponentFixture<SecondStepComponent>;
  let api: HttpTestingController;
  let navigateRoot: jasmine.Spy;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthenticationModule, IonicModule.forRoot(), RouterTestingModule],
    }).compileComponents();

    api = TestBed.inject(HttpTestingController);
    navigateRoot = spyOn(TestBed.inject(NavController), 'navigateRoot');
  });

  function open(session: Session) {
    TestBed.inject(AuthenticationService).session = session;
    fixture = TestBed.createComponent(SecondStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  const text = () => fixture.nativeElement.textContent;

  it('should help to set up the app and show the recovery code before it goes on', fakeAsync(() => {
    open({ step: 'TOTP_SETUP', setup: { key: 'ABCDEFGH', uri: 'otpauth://totp/cashtrack' } });
    expect(fixture.nativeElement.querySelector('qr-code path')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('a').href).toBe('otpauth://totp/cashtrack');
    expect(text()).toContain('ABCDEFGH');

    component.code = '123456';
    component.send();
    const request = api.expectOne('/api/auth/totp');
    expect(request.request.body).toEqual({ code: '123456' });
    request.flush({ step: 'DONE', recoveryCode: 'ABCD-EFGH-IJKL-MNOP' });
    tick();
    fixture.detectChanges();

    expect(text()).toContain('ABCD-EFGH-IJKL-MNOP');
    expect(navigateRoot).not.toHaveBeenCalled();
  }));

  it('should open the app after the right code', fakeAsync(() => {
    open({ step: 'TOTP' });
    component.send();
    api.expectOne('/api/auth/totp').flush({ step: 'DONE' });
    tick();

    expect(navigateRoot).toHaveBeenCalledOnceWith('/');
  }));

  it('should ask again after a wrong code', fakeAsync(() => {
    open({ step: 'TOTP' });
    component.code = '000000';
    component.send();
    api.expectOne('/api/auth/totp')
      .flush({ detail: 'This code is wrong.' }, { status: 401, statusText: 'Unauthorized' });
    tick();
    fixture.detectChanges();

    expect(text()).toContain('This code is wrong.');
    expect(component.code).toBe('');
    expect(navigateRoot).not.toHaveBeenCalled();
  }));

  it('should replace a lost app with the recovery code', fakeAsync(() => {
    open({ step: 'TOTP' });
    component.recovering = true;
    component.code = 'ABCD-EFGH-IJKL-MNOP';
    component.send();
    const request = api.expectOne('/api/auth/recovery');
    expect(request.request.body).toEqual({ code: 'ABCD-EFGH-IJKL-MNOP' });
    request.flush({ step: 'TOTP_SETUP', setup: { key: 'NEWKEY', uri: 'otpauth://totp/cashtrack' } });
    tick();
    fixture.detectChanges();

    expect(component.recovering).toBeFalse();
    expect(text()).toContain('NEWKEY');
  }));
});

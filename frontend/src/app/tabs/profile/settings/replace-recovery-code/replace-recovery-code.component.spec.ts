import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ModalController } from '@ionic/angular';

import { ReplaceRecoveryCodeComponent } from './replace-recovery-code.component';

describe('ReplaceRecoveryCodeComponent', () => {
  it('should show the new code after the password', async () => {
    const modals = { dismiss: vi.fn() };
    TestBed.configureTestingModule({ providers: [{ provide: ModalController, useValue: modals }] });
    const fixture = TestBed.createComponent(ReplaceRecoveryCodeComponent);
    fixture.componentInstance.password.set('correct horse battery');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Your previous code will not work any more.');

    const sending = fixture.componentInstance.send();
    const call = TestBed.inject(HttpTestingController)
      .expectOne({ method: 'POST', url: '/api/account/recovery-code' });
    expect(call.request.body).toEqual({ password: 'correct horse battery' });
    call.flush({ recoveryCode: 'ABCD-EFGH-IJKL-MNOP' });
    await sending;
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('ABCD-EFGH-IJKL-MNOP');

    fixture.nativeElement.querySelector('app-recovery-code ion-button').click();
    expect(modals.dismiss).toHaveBeenCalled();
  });
});

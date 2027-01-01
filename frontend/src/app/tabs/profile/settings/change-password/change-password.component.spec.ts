import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgForm } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ModalController } from '@ionic/angular';

import { DialogService } from '../../../../services/dialog.service';
import { ChangePasswordComponent } from './change-password.component';

describe('ChangePasswordComponent', () => {
  const dialogs = { tell: vi.fn() };
  const modals = { dismiss: vi.fn() };
  let component: ChangePasswordComponent;
  let fixture: ComponentFixture<ChangePasswordComponent>;
  let api: HttpTestingController;

  beforeEach(async () => {
    vi.resetAllMocks();
    TestBed.configureTestingModule({
      providers: [
        { provide: DialogService, useValue: dialogs },
        { provide: ModalController, useValue: modals },
      ],
    });
    api = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ChangePasswordComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should save the new password', async () => {
    component.currentPassword.set('correct horse battery');
    component.newPassword.set('incorrect horse battery');
    const saving = component.save();
    const call = api.expectOne({ method: 'PUT', url: '/api/account/password' });
    expect(call.request.body).toEqual({
      currentPassword: 'correct horse battery',
      newPassword: 'incorrect horse battery',
    });
    call.flush(null);
    await saving;

    expect(modals.dismiss).toHaveBeenCalled();
    expect(dialogs.tell).toHaveBeenCalledExactlyOnceWith('Your new password is saved.');
  });

  it('should stay open when the current password is wrong', async () => {
    const saving = component.save();
    expect(component.busy()).toBe(true);
    api.expectOne('/api/account/password').flush(null, { status: 400, statusText: 'Bad Request' });

    await expect(saving).rejects.toThrow();
    expect(component.busy()).toBe(false);
    expect(modals.dismiss).not.toHaveBeenCalled();
  });

  it('should refuse a short password', () => {
    const { controls } = fixture.debugElement.query(By.directive(NgForm)).injector.get(NgForm);
    for (const [value, valid] of [['too short', false], ['long enough!', true]]) {
      controls['newPassword'].setValue(value);
      expect(controls['newPassword'].valid, `${value}`).toBe(valid);
    }
  });
});

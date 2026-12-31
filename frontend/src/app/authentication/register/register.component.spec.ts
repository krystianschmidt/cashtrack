import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgForm } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { NavController } from '@ionic/angular';

import { RegisterComponent } from './register.component';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [{ provide: ActivatedRoute, useValue: { snapshot: { fragment: 'ABCD-EFGH-IJKL-MNOP' } } }],
    });
    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should take the invitation code from the link and register', async () => {
    const navigateRoot = vi.spyOn(TestBed.inject(NavController), 'navigateRoot').mockResolvedValue(true);
    component.name.set('Jane');
    component.username.set('jane');
    component.password.set('correct horse battery');
    const registration = component.register();
    const call = TestBed.inject(HttpTestingController).expectOne('/api/auth/register');
    expect(call.request.body).toEqual({
      invitation: 'ABCD-EFGH-IJKL-MNOP',
      name: 'Jane',
      username: 'jane',
      password: 'correct horse battery',
    });
    call.flush({ step: 'TOTP_SETUP', setup: { key: 'ABCDEFGH', uri: 'otpauth://totp/cashtrack' } });
    await registration;

    expect(navigateRoot).toHaveBeenCalledExactlyOnceWith('/auth/second-step');
  });

  it('should accept only valid usernames', () => {
    const username = fixture.debugElement.query(By.directive(NgForm)).injector.get(NgForm).controls['username'];
    for (const [value, valid] of [['jane.doe-1', true], ['jane doe', false], ['jane..doe', false], ['', false]]) {
      username.setValue(value);
      expect(username.valid, `${value}`).toBe(valid);
    }
  });
});

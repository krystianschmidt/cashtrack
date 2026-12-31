import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { NgForm } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { IonicModule, NavController } from '@ionic/angular';

import { AuthenticationModule } from '../authentication.module';
import { RegisterComponent } from './register.component';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthenticationModule, IonicModule.forRoot(), RouterTestingModule],
      providers: [{ provide: ActivatedRoute, useValue: { snapshot: { fragment: 'ABCD-EFGH-IJKL-MNOP' } } }],
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should take the invitation code from the link and register', fakeAsync(() => {
    const navigateRoot = spyOn(TestBed.inject(NavController), 'navigateRoot');
    Object.assign(component.registration, { name: 'Jane', username: 'jane', password: 'correct horse battery' });
    component.register();
    const request = TestBed.inject(HttpTestingController).expectOne('/api/auth/register');
    expect(request.request.body).toEqual({
      invitation: 'ABCD-EFGH-IJKL-MNOP',
      name: 'Jane',
      username: 'jane',
      password: 'correct horse battery',
    });
    request.flush({ step: 'TOTP_SETUP', setup: { key: 'ABCDEFGH', uri: 'otpauth://totp/cashtrack' } });
    tick();

    expect(navigateRoot).toHaveBeenCalledOnceWith('/auth/second-step');
  }));

  it('should accept only valid usernames', () => {
    const username = fixture.debugElement.query(By.directive(NgForm)).injector.get(NgForm).controls['username'];
    for (const [value, valid] of [['jane.doe-1', true], ['jane doe', false], ['jane..doe', false], ['', false]]) {
      username.setValue(value);
      expect(username.valid).withContext(`${value}`).toBe(valid as boolean);
    }
  });
});

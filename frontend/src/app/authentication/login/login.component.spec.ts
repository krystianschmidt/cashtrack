import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavController } from '@ionic/angular';
import { MockInstance } from 'vitest';

import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let api: HttpTestingController;
  let navigateRoot: MockInstance;

  beforeEach(async () => {
    navigateRoot = vi.spyOn(TestBed.inject(NavController), 'navigateRoot').mockResolvedValue(true);
    api = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should show why the login failed', async () => {
    const login = component.login();
    expect(component.busy()).toBe(true);
    api.expectOne('/api/auth/login')
      .flush({ detail: 'Wrong username or password.' }, { status: 401, statusText: 'Unauthorized' });
    await login;
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Wrong username or password.');
    expect(component.busy()).toBe(false);
    expect(navigateRoot).not.toHaveBeenCalled();
  });

  it('should go on to the second step', async () => {
    component.username.set('jane');
    component.password.set('correct horse battery');
    const login = component.login();
    const call = api.expectOne('/api/auth/login');
    expect(call.request.body).toEqual({ username: 'jane', password: 'correct horse battery' });
    call.flush({ step: 'TOTP' });
    await login;

    expect(navigateRoot).toHaveBeenCalledExactlyOnceWith('/auth/second-step');
  });
});

import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { IonicModule, NavController } from '@ionic/angular';

import { AuthenticationModule } from '../authentication.module';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let navigateRoot: jasmine.Spy;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthenticationModule, IonicModule.forRoot(), RouterTestingModule],
    }).compileComponents();

    navigateRoot = spyOn(TestBed.inject(NavController), 'navigateRoot');
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should show why the login failed', fakeAsync(() => {
    component.login();
    TestBed.inject(HttpTestingController).expectOne('/api/auth/login')
      .flush({ detail: 'Wrong username or password.' }, { status: 401, statusText: 'Unauthorized' });
    tick();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Wrong username or password.');
    expect(component.busy).toBeFalse();
    expect(navigateRoot).not.toHaveBeenCalled();
  }));

  it('should go on to the second step', fakeAsync(() => {
    component.login();
    TestBed.inject(HttpTestingController).expectOne('/api/auth/login').flush({ step: 'TOTP' });
    tick();

    expect(navigateRoot).toHaveBeenCalledOnceWith('/auth/second-step');
  }));
});

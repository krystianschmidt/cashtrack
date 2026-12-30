import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { IonicModule } from '@ionic/angular';

import { AuthenticationModule } from '../authentication.module';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthenticationModule, IonicModule.forRoot(), RouterTestingModule]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show an error after a failed login', fakeAsync(() => {
    component.loginClicked();
    TestBed.inject(HttpTestingController)
      .expectOne(request => request.url.endsWith('auth/iAm'))
      .flush(null, { status: 401, statusText: 'Unauthorized' });
    tick();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Wrong username or password');
  }));
});

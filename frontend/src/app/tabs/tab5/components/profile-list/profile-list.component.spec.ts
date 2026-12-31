import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { AlertController, IonicModule, IonRouterOutlet, ModalController, NavController } from '@ionic/angular';

import { AuthenticationService } from '../../../../services/authentication.service';
import { ProfileListComponent } from './profile-list.component';

describe('ProfileListComponent', () => {
  let component: ProfileListComponent;
  let fixture: ComponentFixture<ProfileListComponent>;
  let alerts: jasmine.SpyObj<AlertController>;
  let navigation: jasmine.SpyObj<NavController>;
  let api: HttpTestingController;

  beforeEach(async () => {
    alerts = jasmine.createSpyObj('AlertController', ['create']);
    alerts.create.and.resolveTo(jasmine.createSpyObj('alert', ['present']));
    navigation = jasmine.createSpyObj('NavController', ['navigateRoot']);
    await TestBed.configureTestingModule({
      declarations: [ProfileListComponent],
      imports: [IonicModule.forRoot()],
      providers: [
        { provide: AlertController, useValue: alerts },
        { provide: ModalController, useValue: jasmine.createSpyObj('ModalController', ['dismiss']) },
        { provide: NavController, useValue: navigation },
        { provide: IonRouterOutlet, useValue: {} },
      ],
    }).compileComponents();

    api = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ProfileListComponent);
    component = fixture.componentInstance;
  });

  function signIn(admin: boolean) {
    const user = { username: 'jane', name: 'Jane', admin };
    TestBed.inject(AuthenticationService).session = { step: 'DONE', user };
    fixture.detectChanges();
  }

  it('should offer invitations only to administrators', () => {
    signIn(false);
    expect(fixture.nativeElement.textContent).not.toContain('Invite someone');
    signIn(true);
    expect(fixture.nativeElement.textContent).toContain('Invite someone');
  });

  it('should show a link that contains the invitation', fakeAsync(() => {
    component.invite();
    api.expectOne({ method: 'POST', url: '/api/invitations' })
      .flush({ code: 'ABCD-EFGH-IJKL-MNOP', expiresAt: '2026-01-08T12:00:00Z' });
    tick();

    const [{ message, inputs }] = alerts.create.calls.mostRecent().args as any[];
    expect(message).toContain('8 January');
    expect(inputs[0].value).toBe(`${location.origin}/auth/register#ABCD-EFGH-IJKL-MNOP`);
  }));

  it('should open the login after the logout', fakeAsync(() => {
    signIn(true);
    component.logout();
    tick();
    api.expectOne('/api/auth/logout').flush(null);
    tick();
    api.expectOne('/api/auth/session').flush({ step: 'PASSWORD' });
    tick();

    expect(navigation.navigateRoot).toHaveBeenCalledOnceWith('/auth/login');
  }));
});

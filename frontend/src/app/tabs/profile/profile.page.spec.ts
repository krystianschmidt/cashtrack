import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AlertController, IonRouterOutlet, NavController } from '@ionic/angular';

import { fakeFinance } from '../../../testing/fake-finance';
import { AuthenticationService } from '../../services/authentication.service';
import { DialogService } from '../../services/dialog.service';
import { FinanceService } from '../../services/finance.service';
import { ProfilePage } from './profile.page';

describe('ProfilePage', () => {
  const alerts = { create: vi.fn() };
  const dialogs = { confirm: vi.fn() };
  const finance = fakeFinance();
  const navigation = { navigateRoot: vi.fn() };
  let component: ProfilePage;
  let fixture: ComponentFixture<ProfilePage>;
  let api: HttpTestingController;

  beforeEach(() => {
    vi.resetAllMocks();
    alerts.create.mockResolvedValue({ present: async () => {} });
    TestBed.configureTestingModule({
      providers: [
        { provide: AlertController, useValue: alerts },
        { provide: DialogService, useValue: dialogs },
        { provide: FinanceService, useValue: finance },
        { provide: IonRouterOutlet, useValue: {} },
        { provide: NavController, useValue: navigation },
      ],
    });
    api = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ProfilePage);
    component = fixture.componentInstance;
  });

  async function signIn(admin: boolean): Promise<string> {
    const user = { username: 'jane', name: 'Jane Doe', admin };
    TestBed.inject(AuthenticationService).session.set({ step: 'DONE', user });
    await fixture.whenStable();
    return fixture.nativeElement.textContent;
  }

  it('should show who is signed in', async () => {
    const text = await signIn(false);
    expect(text).toContain('jane');
    expect(text).toContain('Jane Doe');
  });

  it('should offer invitations only to administrators', async () => {
    expect(await signIn(false)).not.toContain('Invite someone');
    expect(await signIn(true)).toContain('Invite someone');
  });

  it('should show a link that contains the invitation', async () => {
    const invitation = component.invite();
    api.expectOne({ method: 'POST', url: '/api/invitations' })
      .flush({ code: 'ABCD-EFGH-IJKL-MNOP', expiresAt: '2026-01-08T12:00:00Z' });
    await invitation;

    expect(alerts.create).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      message: expect.stringContaining('January 8'),
      inputs: [expect.objectContaining({ value: `${location.origin}/auth/register#ABCD-EFGH-IJKL-MNOP` })],
    }));
  });

  it('should save all transactions in a file', async () => {
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:transactions');
    const save = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockReturnValue();
    finance.exportTransactions.mockResolvedValue(new Blob(['Date,Category,Amount,Description']));
    await component.export();

    expect(save).toHaveBeenCalledOnce();
    const link = save.mock.contexts[0] as HTMLAnchorElement;
    expect(link.download).toMatch(/^cashtrack-\d{4}-\d{2}-\d{2}\.csv$/);
    expect(link.href).toBe('blob:transactions');
  });

  it('should open the login after the logout', async () => {
    dialogs.confirm.mockResolvedValue(true);
    const logout = component.logout();
    await vi.waitFor(() => api.expectOne('/api/auth/logout').flush(null));
    await vi.waitFor(() => api.expectOne('/api/auth/session').flush({ step: 'PASSWORD' }));
    await logout;

    expect(navigation.navigateRoot).toHaveBeenCalledExactlyOnceWith('/auth/login');
  });

  it('should not log out without a confirmation', async () => {
    dialogs.confirm.mockResolvedValue(false);
    await component.logout();

    api.expectNone('/api/auth/logout');
  });
});

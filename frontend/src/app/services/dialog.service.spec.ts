import { TestBed } from '@angular/core/testing';
import { AlertController, ModalController } from '@ionic/angular';

import { SettingsComponent } from '../tabs/profile/settings/settings.component';
import { DialogService } from './dialog.service';

describe('DialogService', () => {
  /** An overlay that the user closes like this. */
  function closedWith(role: string) {
    return { present: async () => {}, onDidDismiss: async () => ({ role }) };
  }

  it('should tell how the user has closed a dialog', async () => {
    const modals = { create: vi.fn().mockResolvedValue(closedWith('saved')), getTop: async () => undefined };
    TestBed.configureTestingModule({ providers: [{ provide: ModalController, useValue: modals }] });

    const inputs = { any: 'input' };
    expect(await TestBed.inject(DialogService).open(SettingsComponent, 'Settings', inputs)).toBe('saved');
    expect(modals.create).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      component: SettingsComponent,
      componentProps: inputs,
      htmlAttributes: { 'aria-label': 'Settings' },
    }));
  });

  it('should only take "Yes" for a yes', async () => {
    const alerts = { create: vi.fn() };
    TestBed.configureTestingModule({ providers: [{ provide: AlertController, useValue: alerts }] });
    const dialogs = TestBed.inject(DialogService);

    for (const [role, answer] of [['destructive', true], ['cancel', false], ['backdrop', false]] as const) {
      alerts.create.mockResolvedValue(closedWith(role));
      expect(await dialogs.confirm('Really?'), role).toBe(answer);
    }
    expect(alerts.create).toHaveBeenCalledWith(expect.objectContaining({ header: 'Really?' }));
  });
});

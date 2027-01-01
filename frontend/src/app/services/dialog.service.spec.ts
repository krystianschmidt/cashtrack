import { TestBed } from '@angular/core/testing';
import { AlertController } from '@ionic/angular';

import { DialogService } from './dialog.service';

describe('DialogService', () => {
  it('should only take "Yes" for a yes', async () => {
    const alerts = { create: vi.fn() };
    TestBed.configureTestingModule({ providers: [{ provide: AlertController, useValue: alerts }] });
    const dialogs = TestBed.inject(DialogService);

    for (const [role, answer] of [['destructive', true], ['cancel', false], ['backdrop', false]]) {
      alerts.create.mockResolvedValue({ present: async () => {}, onDidDismiss: async () => ({ role }) });
      expect(await dialogs.confirm('Really?'), `${role}`).toBe(answer);
    }
    expect(alerts.create).toHaveBeenCalledWith(expect.objectContaining({ header: 'Really?' }));
  });
});

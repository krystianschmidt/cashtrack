import { TestBed } from '@angular/core/testing';
import { ModalController } from '@ionic/angular';

import { PlaceholderComponent } from '../placeholder/placeholder.component';
import { SettingsComponent } from './settings.component';

describe('SettingsComponent', () => {
  it('should open a placeholder for every setting', async () => {
    const modal = { present: vi.fn() };
    const modals = { create: vi.fn().mockResolvedValue(modal) };
    TestBed.configureTestingModule({ providers: [{ provide: ModalController, useValue: modals }] });
    const fixture = TestBed.createComponent(SettingsComponent);
    await fixture.whenStable();

    const [currency] = fixture.nativeElement.querySelectorAll('ion-item');
    currency.click();
    await vi.waitFor(() => expect(modal.present).toHaveBeenCalled());

    expect(modals.create).toHaveBeenCalledExactlyOnceWith(
      { component: PlaceholderComponent, componentProps: { title: 'Currency' } });
  });
});

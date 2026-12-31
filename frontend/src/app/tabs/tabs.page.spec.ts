import { TestBed } from '@angular/core/testing';
import { IonRouterOutlet, ModalController } from '@ionic/angular';

import { AddTransactionComponent } from '../shared/add-transaction/add-transaction.component';
import { TabsPage } from './tabs.page';

describe('TabsPage', () => {
  it('should offer to add an expense or an income', async () => {
    const modal = { present: vi.fn() };
    const modals = { create: vi.fn().mockResolvedValue(modal) };
    TestBed.configureTestingModule({
      providers: [
        { provide: IonRouterOutlet, useValue: {} },
        { provide: ModalController, useValue: modals },
      ],
    });
    const fixture = TestBed.createComponent(TabsPage);
    await fixture.whenStable();

    const [expense, income] = fixture.nativeElement.querySelectorAll('ion-fab-list ion-fab-button');
    for (const [button, isExpense] of [[expense, true], [income, false]]) {
      button.click();
      await vi.waitFor(() => expect(modal.present).toHaveBeenCalledOnce());
      modal.present.mockClear();

      expect(modals.create).toHaveBeenLastCalledWith(
        expect.objectContaining({ component: AddTransactionComponent, componentProps: { isExpense } }));
    }
  });
});

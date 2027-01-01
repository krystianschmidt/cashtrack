import { TestBed } from '@angular/core/testing';

import { DialogService } from '../services/dialog.service';
import { AddTransactionComponent } from '../shared/add-transaction/add-transaction.component';
import { TabsPage } from './tabs.page';

describe('TabsPage', () => {
  it('should offer to add an expense or an income', async () => {
    const dialogs = { open: vi.fn() };
    TestBed.configureTestingModule({ providers: [{ provide: DialogService, useValue: dialogs }] });
    const fixture = TestBed.createComponent(TabsPage);
    await fixture.whenStable();

    const [expense, income] = fixture.nativeElement.querySelectorAll('ion-fab-list ion-fab-button');
    expense.click();
    expect(dialogs.open).toHaveBeenLastCalledWith(AddTransactionComponent, 'Add an expense', { isExpense: true });
    income.click();
    expect(dialogs.open).toHaveBeenLastCalledWith(AddTransactionComponent, 'Add an income', { isExpense: false });
  });
});

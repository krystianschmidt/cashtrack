import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalController } from '@ionic/angular';

import { EXPENSE } from '../../../../testing/samples';
import { DialogService } from '../../../services/dialog.service';
import { FinanceService } from '../../../services/finance.service';
import { LANGUAGE } from '../../../texts/texts';
import { TransactionDetailComponent } from './transaction-detail.component';

describe('TransactionDetailComponent', () => {
  const dialogs = { confirm: vi.fn(), open: vi.fn() };
  const modals = { dismiss: vi.fn() };
  const finance = { deleteTransaction: vi.fn() };
  let component: TransactionDetailComponent;
  let fixture: ComponentFixture<TransactionDetailComponent>;

  beforeEach(async () => {
    vi.resetAllMocks();
    TestBed.configureTestingModule({
      providers: [
        { provide: DialogService, useValue: dialogs },
        { provide: ModalController, useValue: modals },
        { provide: FinanceService, useValue: finance },
      ],
    });
    fixture = TestBed.createComponent(TransactionDetailComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('transaction', EXPENSE);
    await fixture.whenStable();
  });

  it('should show the transaction', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('-€42.50');
    expect(text).toContain('Thursday, January 15, 2026');
    expect(text).toContain('Expense');
    expect(text).toContain('Groceries');
    expect(text).toContain('Weekly shopping');
  });

  it('should leave out an empty description', async () => {
    expect(fixture.nativeElement.textContent).toContain('Description');
    fixture.componentRef.setInput('transaction', { ...EXPENSE, description: '' });
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).not.toContain('Description');
  });

  it('should show texts, dates and amounts in the same language', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [{ provide: LANGUAGE, useValue: 'de' }] });
    fixture = TestBed.createComponent(TransactionDetailComponent);
    fixture.componentRef.setInput('transaction', EXPENSE);
    await fixture.whenStable();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('-42,50\u00a0€');
    expect(text).toContain('Donnerstag, 15. Januar 2026');
    expect(text).toContain('Ausgabe');
  });

  it('should remove the transaction after a confirmation', async () => {
    dialogs.confirm.mockResolvedValue(true);
    await component.delete();

    expect(finance.deleteTransaction).toHaveBeenCalledExactlyOnceWith('t1');
    expect(modals.dismiss).toHaveBeenCalled();
  });

  it('should keep the transaction without a confirmation', async () => {
    dialogs.confirm.mockResolvedValue(false);
    await component.delete();

    expect(finance.deleteTransaction).not.toHaveBeenCalled();
    expect(modals.dismiss).not.toHaveBeenCalled();
  });

  it('should close when the transaction has changed, because it shows the old one', async () => {
    dialogs.open.mockResolvedValue('cancel');
    await component.edit();
    expect(modals.dismiss).not.toHaveBeenCalled();

    dialogs.open.mockResolvedValue('saved');
    await component.edit();
    expect(modals.dismiss).toHaveBeenCalled();
  });
});

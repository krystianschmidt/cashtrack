import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AlertController, IonicModule, ModalController } from '@ionic/angular';

import { EXPENSE } from '../../../../../../testing/samples';
import { FinanceService } from '../../../../../services/finance.service';
import { TransactionDetailComponent } from './transaction-detail.component';

describe('TransactionDetailComponent', () => {
  let component: TransactionDetailComponent;
  let fixture: ComponentFixture<TransactionDetailComponent>;
  let alerts: jasmine.SpyObj<AlertController>;
  let modals: jasmine.SpyObj<ModalController>;
  let finance: jasmine.SpyObj<FinanceService>;

  beforeEach(async () => {
    alerts = jasmine.createSpyObj('AlertController', ['create']);
    modals = jasmine.createSpyObj('ModalController', ['create', 'dismiss']);
    finance = jasmine.createSpyObj('FinanceService', ['deleteTransaction']);
    await TestBed.configureTestingModule({
      declarations: [TransactionDetailComponent],
      imports: [IonicModule.forRoot()],
      providers: [
        { provide: AlertController, useValue: alerts },
        { provide: ModalController, useValue: modals },
        { provide: FinanceService, useValue: finance },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TransactionDetailComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('transaction', EXPENSE);
    fixture.detectChanges();
  });

  /** A dialog that the user closes with this button. */
  function dialog(role: string) {
    return jasmine.createSpyObj('dialog', { present: Promise.resolve(), onDidDismiss: Promise.resolve({ role }) });
  }

  it('should show the transaction', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('-€42.50');
    expect(text).toContain('Thursday, 15 January 2026');
    expect(text).toContain('Expense');
    expect(text).toContain('Groceries');
    expect(text).toContain('Weekly shopping');
  });

  it('should remove the transaction after a confirmation', async () => {
    alerts.create.and.resolveTo(dialog('destructive'));
    await component.delete();

    expect(finance.deleteTransaction).toHaveBeenCalledOnceWith('t1');
    expect(modals.dismiss).toHaveBeenCalled();
  });

  it('should keep the transaction without a confirmation', async () => {
    alerts.create.and.resolveTo(dialog('cancel'));
    await component.delete();

    expect(finance.deleteTransaction).not.toHaveBeenCalled();
    expect(modals.dismiss).not.toHaveBeenCalled();
  });

  it('should close when the transaction has changed, because it shows the old one', async () => {
    modals.create.and.resolveTo(dialog('cancel'));
    await component.edit();
    expect(modals.dismiss).not.toHaveBeenCalled();

    modals.create.and.resolveTo(dialog('saved'));
    await component.edit();
    expect(modals.dismiss).toHaveBeenCalled();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgForm } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ModalController } from '@ionic/angular';

import { fakeFinance } from '../../../testing/fake-finance';
import { EXPENSE } from '../../../testing/samples';
import { FinanceService, toIsoDate } from '../../services/finance.service';
import { AddTransactionComponent } from './add-transaction.component';

describe('AddTransactionComponent', () => {
  const modals = { dismiss: vi.fn() };
  let finance: ReturnType<typeof fakeFinance>;
  let component: AddTransactionComponent;
  let fixture: ComponentFixture<AddTransactionComponent>;

  beforeEach(() => {
    vi.resetAllMocks();
    finance = fakeFinance();
    TestBed.configureTestingModule({
      providers: [
        { provide: FinanceService, useValue: finance },
        { provide: ModalController, useValue: modals },
      ],
    });
    fixture = TestBed.createComponent(AddTransactionComponent);
    component = fixture.componentInstance;
  });

  it('should save an expense as a negative amount', async () => {
    fixture.componentRef.setInput('isExpense', true);
    component.amount.set('12,5');
    component.categoryId.set('c1');
    component.description.set('Bread');
    await component.confirm();

    expect(finance.createTransaction).toHaveBeenCalledExactlyOnceWith(
      { categoryId: 'c1', date: toIsoDate(new Date()), amount: -12.5, description: 'Bread' });
    expect(modals.dismiss).toHaveBeenCalledExactlyOnceWith(null, 'saved');
  });

  it('should save an income as a positive amount', async () => {
    fixture.componentRef.setInput('isExpense', false);
    component.amount.set('12.50');
    await component.confirm();

    expect(finance.createTransaction).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ amount: 12.5 }));
  });

  it('should change an existing transaction', async () => {
    fixture.componentRef.setInput('transaction', EXPENSE);
    fixture.componentRef.setInput('isExpense', true);
    expect(component.amount()).toBe('42.50');

    component.amount.set('40');
    await component.confirm();

    expect(finance.updateTransaction).toHaveBeenCalledExactlyOnceWith(
      't1', { categoryId: 'c1', date: '2026-01-15', amount: -40, description: 'Weekly shopping' });
  });

  it('should stay open if the transaction could not be saved', async () => {
    finance.createTransaction.mockRejectedValue(new Error('No connection'));
    await expect(component.confirm()).rejects.toThrow('No connection');

    expect(modals.dismiss).not.toHaveBeenCalled();
    expect(component.busy()).toBe(false);
  });

  it('should accept only amounts in euros and cents', async () => {
    await expectValidation('amount', [['12,50', true], ['12.50', true], ['12.345', false], ['0', false], ['', false]]);
  });

  it('should notice typos in the year', async () => {
    await expectValidation('date', [['2026-01-15', true], ['0202-01-15', false], ['12026-01-15', false], ['', false]]);
  });

  async function expectValidation(name: string, values: [value: string, valid: boolean][]) {
    await fixture.whenStable();
    const field = fixture.debugElement.query(By.directive(NgForm)).injector.get(NgForm).controls[name];
    for (const [value, valid] of values) {
      field.setValue(value);
      expect(field.valid, value).toBe(valid);
    }
  }
});

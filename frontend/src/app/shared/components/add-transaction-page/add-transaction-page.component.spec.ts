import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, NgForm } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { IonicModule, ModalController } from '@ionic/angular';
import { of } from 'rxjs';

import { EXPENSE, GROCERIES } from '../../../../testing/samples';
import { FinanceService, toIsoDate } from '../../../services/finance.service';
import { AddTransactionPageComponent } from './add-transaction-page.component';

describe('AddTransactionPageComponent', () => {
  let component: AddTransactionPageComponent;
  let fixture: ComponentFixture<AddTransactionPageComponent>;
  let finance: jasmine.SpyObj<FinanceService>;
  let modals: jasmine.SpyObj<ModalController>;

  beforeEach(async () => {
    finance = jasmine.createSpyObj('FinanceService', ['createTransaction', 'updateTransaction'], {
      categories$: of([GROCERIES]),
    });
    modals = jasmine.createSpyObj('ModalController', ['dismiss']);
    await TestBed.configureTestingModule({
      declarations: [AddTransactionPageComponent],
      imports: [FormsModule, IonicModule.forRoot()],
      providers: [
        { provide: FinanceService, useValue: finance },
        { provide: ModalController, useValue: modals },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AddTransactionPageComponent);
    component = fixture.componentInstance;
  });

  it('should save an expense as a negative amount', async () => {
    Object.assign(component, { isExpense: true, amount: '12,5', categoryId: 'c1', description: 'Bread' });
    await component.confirm();

    expect(finance.createTransaction).toHaveBeenCalledOnceWith(
      { categoryId: 'c1', date: toIsoDate(new Date()), amount: -12.5, description: 'Bread' });
    expect(modals.dismiss).toHaveBeenCalledOnceWith(null, 'saved');
  });

  it('should save an income as a positive amount', async () => {
    Object.assign(component, { isExpense: false, amount: '12.50' });
    await component.confirm();

    expect(finance.createTransaction).toHaveBeenCalledOnceWith(jasmine.objectContaining({ amount: 12.5 }));
  });

  it('should change an existing transaction', async () => {
    fixture.componentRef.setInput('transaction', EXPENSE);
    fixture.componentRef.setInput('isExpense', true);
    fixture.detectChanges();
    expect(component.amount).toBe('42.50');

    component.amount = '40';
    await component.confirm();

    expect(finance.updateTransaction).toHaveBeenCalledOnceWith(
      't1', { categoryId: 'c1', date: '2026-01-15', amount: -40, description: 'Weekly shopping' });
  });

  it('should stay open if the transaction could not be saved', async () => {
    finance.createTransaction.and.rejectWith(new Error());
    await expectAsync(component.confirm()).toBeRejected();

    expect(modals.dismiss).not.toHaveBeenCalled();
    expect(component.busy).toBeFalse();
  });

  it('should accept only amounts in euros and cents', async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    const amount = fixture.debugElement.query(By.directive(NgForm)).injector.get(NgForm).controls['amount'];
    for (const [value, valid] of [['12,50', true], ['12.50', true], ['12.345', false], ['0', false], ['', false]]) {
      amount.setValue(value);
      expect(amount.valid).withContext(`${value}`).toBe(valid as boolean);
    }
  });
});

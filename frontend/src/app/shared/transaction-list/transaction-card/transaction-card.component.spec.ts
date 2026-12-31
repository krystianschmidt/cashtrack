import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EXPENSE, INCOME } from '../../../../testing/samples';
import { TransactionCardComponent } from './transaction-card.component';

describe('TransactionCardComponent', () => {
  let fixture: ComponentFixture<TransactionCardComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(TransactionCardComponent);
  });

  it('should show an expense', async () => {
    fixture.componentRef.setInput('transaction', EXPENSE);
    await fixture.whenStable();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Groceries');
    expect(text).toContain('Weekly shopping');
    expect(fixture.nativeElement.querySelector('.expense').textContent).toContain('-€42.50');
  });

  it('should show an income in another color', async () => {
    fixture.componentRef.setInput('transaction', INCOME);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.income').textContent).toContain('€2,500.00');
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { EXPENSE, INCOME } from '../../../../../testing/samples';
import { TransactionCardComponent } from './transaction-card.component';

describe('TransactionCardComponent', () => {
  let fixture: ComponentFixture<TransactionCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TransactionCardComponent],
      imports: [IonicModule.forRoot()],
    }).compileComponents();

    fixture = TestBed.createComponent(TransactionCardComponent);
  });

  it('should show an expense', () => {
    fixture.componentRef.setInput('transaction', EXPENSE);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Groceries');
    expect(text).toContain('Weekly shopping');
    expect(fixture.nativeElement.querySelector('.danger').textContent).toContain('-€42.50');
  });

  it('should show an income in another color', () => {
    fixture.componentRef.setInput('transaction', INCOME);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.success').textContent).toContain('€2,500.00');
  });
});

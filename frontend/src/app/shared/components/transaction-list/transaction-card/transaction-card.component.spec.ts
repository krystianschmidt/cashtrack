import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { TransactionCardComponent } from './transaction-card.component';

describe('TransactionCardComponent', () => {
  let component: TransactionCardComponent;
  let fixture: ComponentFixture<TransactionCardComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ TransactionCardComponent ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(TransactionCardComponent);
    component = fixture.componentInstance;
    component.transaction = {
      id: '1',
      category: { label: 'Groceries', iconName: 'cart', color: '#00ff00' },
      description: 'Weekly shopping',
      amount: -42.5,
      timestamp: new Date(2026, 0, 15, 18, 30)
    };
    fixture.detectChanges();
  }));

  it('should show category, description and time', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Groceries');
    expect(text).toContain('Weekly shopping');
    expect(text).toContain('18:30');
  });

  it('should mark expenses and incomes with different colors', () => {
    expect(component.getAmountColor()).toBe('danger');
    component.transaction.amount = 42.5;
    expect(component.getAmountColor()).toBe('success');
  });
});

import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { TransactionDetailComponent } from './transaction-detail.component';

describe('TransactionDetailComponent', () => {
  let component: TransactionDetailComponent;
  let fixture: ComponentFixture<TransactionDetailComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ TransactionDetailComponent ],
      imports: [FormsModule, IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(TransactionDetailComponent);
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

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should treat negative amounts as expenses', () => {
    expect(component.isExpense).toBeTrue();
    component.transaction.amount = 42.5;
    expect(component.isExpense).toBeFalse();
  });
});

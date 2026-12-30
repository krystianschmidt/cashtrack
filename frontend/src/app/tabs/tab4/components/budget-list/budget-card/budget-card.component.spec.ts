import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { BudgetCardComponent } from './budget-card.component';

describe('BudgetCardComponent', () => {
  let fixture: ComponentFixture<BudgetCardComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ BudgetCardComponent ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(BudgetCardComponent);
    fixture.componentInstance.category = {
      id: '1',
      label: 'Groceries',
      iconName: 'cart',
      color: '#00ff00',
      budget: { amount: 300, usedAmount: 120, isExceeded: false }
    };
    fixture.detectChanges();
  }));

  it('should show the category with its budget', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Groceries');
    expect(text).toContain('Amount 300');
    expect(text).toContain('Used Amount 120');
  });
});

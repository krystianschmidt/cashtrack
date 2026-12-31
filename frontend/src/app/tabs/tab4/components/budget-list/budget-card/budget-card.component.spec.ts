import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { GROCERIES, REPORT } from '../../../../../../testing/samples';
import { FinanceService } from '../../../../../services/finance.service';
import { BudgetCardComponent } from './budget-card.component';

describe('BudgetCardComponent', () => {
  const [groceries] = REPORT.categories;
  let fixture: ComponentFixture<BudgetCardComponent>;
  let finance: jasmine.SpyObj<FinanceService>;

  beforeEach(async () => {
    finance = jasmine.createSpyObj('FinanceService', ['updateCategory']);
    await TestBed.configureTestingModule({
      declarations: [BudgetCardComponent],
      imports: [IonicModule.forRoot()],
      providers: [{ provide: FinanceService, useValue: finance }],
    }).compileComponents();

    fixture = TestBed.createComponent(BudgetCardComponent);
    fixture.componentRef.setInput('budget', groceries);
    fixture.detectChanges();
  });

  it('should show what is spent of the budget', () => {
    expect(fixture.nativeElement.textContent).toContain('Groceries');
    expect(fixture.nativeElement.textContent).toContain('€42.50 of €300.00');
    expect(fixture.nativeElement.querySelector('ion-progress-bar').color).toBe('primary');
  });

  it('should highlight an exceeded budget', () => {
    fixture.componentRef.setInput('budget', { ...groceries, expenses: 310, budgetExceeded: true });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('ion-progress-bar').color).toBe('danger');
  });

  it('should remove only the budget of the category', async () => {
    await fixture.componentInstance.delete();

    expect(finance.updateCategory).toHaveBeenCalledOnceWith({ ...GROCERIES, budget: null });
  });
});

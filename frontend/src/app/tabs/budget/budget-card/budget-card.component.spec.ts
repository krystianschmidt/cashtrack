import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GROCERIES, REPORT } from '../../../../testing/samples';
import { DialogService } from '../../../services/dialog.service';
import { FinanceService } from '../../../services/finance.service';
import { BudgetCardComponent } from './budget-card.component';

describe('BudgetCardComponent', () => {
  const [groceries] = REPORT.categories;
  const dialogs = { confirm: vi.fn() };
  const finance = { updateCategory: vi.fn() };
  let fixture: ComponentFixture<BudgetCardComponent>;

  beforeEach(async () => {
    vi.resetAllMocks();
    TestBed.configureTestingModule({
      providers: [
        { provide: DialogService, useValue: dialogs },
        { provide: FinanceService, useValue: finance },
      ],
    });
    fixture = TestBed.createComponent(BudgetCardComponent);
    fixture.componentRef.setInput('budget', groceries);
    await fixture.whenStable();
  });

  it('should show what is spent of the budget', () => {
    expect(fixture.nativeElement.textContent).toContain('Groceries');
    expect(fixture.nativeElement.textContent).toContain('€42.50 of €300.00');
    expect(fixture.nativeElement.querySelector('ion-progress-bar').color).toBe('primary');
  });

  it('should highlight an exceeded budget', async () => {
    fixture.componentRef.setInput('budget', { ...groceries, expenses: 310, budgetExceeded: true });
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('ion-progress-bar').color).toBe('danger');
  });

  it('should remove only the budget of the category, and only after a confirmation', async () => {
    dialogs.confirm.mockResolvedValueOnce(false);
    await fixture.componentInstance.delete();
    expect(finance.updateCategory).not.toHaveBeenCalled();

    dialogs.confirm.mockResolvedValueOnce(true);
    await fixture.componentInstance.delete();
    expect(finance.updateCategory).toHaveBeenCalledExactlyOnceWith({ ...GROCERIES, budget: null });
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject, of } from 'rxjs';

import { GROCERIES, REPORT, SALARY } from '../../../testing/samples';
import { Report } from '../../models/report';
import { FinanceService } from '../../services/finance.service';
import { BudgetPage } from './budget.page';

describe('BudgetPage', () => {
  const finance = {
    categories$: of([GROCERIES, SALARY]),
    month$: new BehaviorSubject('2026-01'),
    report$: new BehaviorSubject<Report | null>(REPORT),
    updateCategory: vi.fn(),
  };
  let component: BudgetPage;
  let fixture: ComponentFixture<BudgetPage>;

  beforeEach(async () => {
    vi.resetAllMocks();
    TestBed.configureTestingModule({ providers: [{ provide: FinanceService, useValue: finance }] });
    fixture = TestBed.createComponent(BudgetPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  async function show(report: Report | null): Promise<HTMLElement> {
    finance.report$.next(report);
    await fixture.whenStable();
    return fixture.nativeElement;
  }

  it('should show the categories with a budget', async () => {
    const element = await show(REPORT);
    expect(element.querySelectorAll('app-budget-card').length).toBe(1);
    expect(element.textContent).toContain('Groceries');
  });

  it('should say that there are none, but only when it is known', async () => {
    const [, salary] = REPORT.categories;
    expect((await show({ ...REPORT, categories: [salary] })).textContent).toContain('There are no budgets yet.');
    expect((await show(null)).textContent).not.toContain('There are no budgets yet.');
  });

  it('should start with the current budget of the category', () => {
    component.category.set(GROCERIES);
    expect(component.budget()).toBe('300.00');
    component.category.set(SALARY);
    expect(component.budget()).toBe('');
  });

  it('should save the budget and close', async () => {
    const dismiss = vi.spyOn(component.modal(), 'dismiss').mockResolvedValue(true);
    component.category.set(GROCERIES);
    component.budget.set('250,5');
    await component.save();

    expect(finance.updateCategory).toHaveBeenCalledExactlyOnceWith({ ...GROCERIES, budget: 250.5 });
    expect(dismiss).toHaveBeenCalled();
  });
});

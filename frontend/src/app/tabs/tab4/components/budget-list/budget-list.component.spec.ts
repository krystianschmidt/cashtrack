import { TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { of } from 'rxjs';

import { REPORT } from '../../../../../testing/samples';
import { Report } from '../../../../models/report';
import { FinanceService } from '../../../../services/finance.service';
import { BudgetCardComponent } from './budget-card/budget-card.component';
import { BudgetListComponent } from './budget-list.component';

describe('BudgetListComponent', () => {
  async function show(report: Report | null): Promise<HTMLElement> {
    await TestBed.configureTestingModule({
      declarations: [BudgetListComponent, BudgetCardComponent],
      imports: [IonicModule.forRoot()],
      providers: [{ provide: FinanceService, useValue: { report$: of(report) } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(BudgetListComponent);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  it('should show the categories with a budget', async () => {
    const element = await show(REPORT);
    expect(element.querySelectorAll('budget-card').length).toBe(1);
    expect(element.textContent).toContain('Groceries');
  });

  it('should say that there are none', async () => {
    const [, salary] = REPORT.categories;
    expect((await show({ ...REPORT, categories: [salary] })).textContent).toContain('There are no budgets yet.');
  });

  it('should show nothing as long as the budgets are unknown', async () => {
    expect((await show(null)).textContent).toBe('');
  });
});

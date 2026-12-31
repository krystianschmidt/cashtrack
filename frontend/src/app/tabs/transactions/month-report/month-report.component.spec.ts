import { TestBed } from '@angular/core/testing';

import { REPORT } from '../../../../testing/samples';
import { MonthReportComponent } from './month-report.component';

describe('MonthReportComponent', () => {
  const [groceries, salary] = REPORT.categories;
  let component: MonthReportComponent;

  beforeEach(() => {
    component = TestBed.createComponent(MonthReportComponent).componentInstance;
  });

  it('should find the categories with the highest income and expenses', () => {
    const fuel = { ...groceries, expenses: 60 };
    const report = { ...REPORT, categories: [groceries, fuel, salary] };

    expect(component.biggest('expenses', report)).toBe(fuel);
    expect(component.biggest('income', report)).toBe(salary);
    expect(component.biggest('income', { ...REPORT, categories: [groceries] })).toBeUndefined();
  });

  it('should find the categories over budget', () => {
    const exceeded = { ...groceries, budgetExceeded: true };

    expect(component.overBudget({ ...REPORT, categories: [exceeded, salary] })).toEqual([exceeded]);
  });
});

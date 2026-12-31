import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { GROCERIES, SALARY } from '../../../../testing/samples';
import { Category } from '../../../models/category';
import { FinanceService } from '../../../services/finance.service';
import { CategoriesComponent } from './categories.component';

describe('CategoriesComponent', () => {
  async function show(categories: Category[] | null): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      providers: [{ provide: FinanceService, useValue: { categories$: of(categories) } }],
    });
    const fixture = TestBed.createComponent(CategoriesComponent);
    await fixture.whenStable();
    return fixture.nativeElement;
  }

  it('should show the categories', async () => {
    const items = (await show([GROCERIES, SALARY])).querySelectorAll('ion-item');
    expect(items.length).toBe(2);
    expect(items[0].textContent).toContain('Groceries');
    expect(items[1].textContent).toContain('Salary');
  });

  it('should say that there are none, but only when it is known', async () => {
    expect((await show([])).textContent).toContain('There are no categories yet.');
    TestBed.resetTestingModule();
    expect((await show(null)).textContent).not.toContain('There are no categories yet.');
  });
});

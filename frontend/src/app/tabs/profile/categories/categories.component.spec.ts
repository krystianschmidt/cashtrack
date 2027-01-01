import { ComponentFixture, TestBed } from '@angular/core/testing';

import { fakeFinance } from '../../../../testing/fake-finance';
import { FinanceService } from '../../../services/finance.service';
import { CategoriesComponent } from './categories.component';

describe('CategoriesComponent', () => {
  let finance: ReturnType<typeof fakeFinance>;
  let fixture: ComponentFixture<CategoriesComponent>;

  beforeEach(async () => {
    finance = fakeFinance();
    TestBed.configureTestingModule({ providers: [{ provide: FinanceService, useValue: finance }] });
    fixture = TestBed.createComponent(CategoriesComponent);
    await fixture.whenStable();
  });

  it('should show the categories', () => {
    const items = fixture.nativeElement.querySelectorAll('ion-item');
    expect(items.length).toBe(2);
    expect(items[0].textContent).toContain('Groceries');
    expect(items[1].textContent).toContain('Salary');
  });

  it('should say that there are none, but only when it is known', async () => {
    finance.categories.set([]);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('There are no categories yet.');

    finance.categories.set(undefined);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).not.toContain('There are no categories yet.');
  });
});

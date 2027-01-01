import { ComponentFixture, TestBed } from '@angular/core/testing';

import { fakeFinance } from '../../../../testing/fake-finance';
import { GROCERIES } from '../../../../testing/samples';
import { DialogService } from '../../../services/dialog.service';
import { FinanceService } from '../../../services/finance.service';
import { CategoriesComponent } from './categories.component';

describe('CategoriesComponent', () => {
  const dialogs = { confirm: vi.fn() };
  let finance: ReturnType<typeof fakeFinance>;
  let fixture: ComponentFixture<CategoriesComponent>;

  beforeEach(async () => {
    finance = fakeFinance();
    TestBed.configureTestingModule({
      providers: [
        { provide: DialogService, useValue: dialogs },
        { provide: FinanceService, useValue: finance },
      ],
    });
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

  it('should remove a category only after a confirmation', async () => {
    dialogs.confirm.mockResolvedValueOnce(false);
    await fixture.componentInstance.delete(GROCERIES);
    expect(finance.deleteCategory).not.toHaveBeenCalled();

    dialogs.confirm.mockResolvedValueOnce(true);
    await fixture.componentInstance.delete(GROCERIES);
    expect(finance.deleteCategory).toHaveBeenCalledExactlyOnceWith('c1');
    expect(dialogs.confirm).toHaveBeenLastCalledWith('Remove the category “Groceries”?');
  });
});

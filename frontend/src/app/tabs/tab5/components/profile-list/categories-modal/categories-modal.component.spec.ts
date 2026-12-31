import { TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { of } from 'rxjs';

import { GROCERIES, SALARY } from '../../../../../../testing/samples';
import { Category } from '../../../../../models/category';
import { FinanceService } from '../../../../../services/finance.service';
import { CategoriesModalComponent } from './categories-modal.component';

describe('CategoriesModalComponent', () => {
  async function show(categories: Category[] | null): Promise<HTMLElement> {
    await TestBed.configureTestingModule({
      declarations: [CategoriesModalComponent],
      imports: [IonicModule.forRoot()],
      providers: [{ provide: FinanceService, useValue: { categories$: of(categories) } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(CategoriesModalComponent);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  it('should show the categories', async () => {
    const labels = (await show([GROCERIES, SALARY])).querySelectorAll('ion-item ion-label');
    expect(Array.from(labels, label => label.textContent)).toEqual(['Groceries', 'Salary']);
  });

  it('should say that there are none, but only when it is known', async () => {
    expect((await show([])).textContent).toContain('There are no categories yet.');
    TestBed.resetTestingModule();
    expect((await show(null)).textContent).not.toContain('There are no categories yet.');
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { of } from 'rxjs';

import { GROCERIES, REPORT, SALARY } from '../../../../testing/samples';
import { FinanceService } from '../../../services/finance.service';
import { Tab4PageModule } from '../tab4.module';
import { BudgetPageComponent } from './budget-page.component';

describe('BudgetPageComponent', () => {
  let component: BudgetPageComponent;
  let fixture: ComponentFixture<BudgetPageComponent>;
  let finance: jasmine.SpyObj<FinanceService>;

  beforeEach(async () => {
    finance = jasmine.createSpyObj('FinanceService', ['updateCategory'], {
      categories$: of([GROCERIES, SALARY]),
      report$: of(REPORT),
    });
    await TestBed.configureTestingModule({
      imports: [Tab4PageModule, IonicModule.forRoot()],
      providers: [{ provide: FinanceService, useValue: finance }],
    }).compileComponents();

    fixture = TestBed.createComponent(BudgetPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should start with the current budget of the category', () => {
    component.selectCategory(GROCERIES);
    expect(component.budget).toBe('300.00');
    component.selectCategory(SALARY);
    expect(component.budget).toBe('');
  });

  it('should save the budget and close', async () => {
    const dismiss = spyOn(component.modal, 'dismiss');
    component.selectCategory(GROCERIES);
    component.budget = '250,5';
    await component.saveBudget();

    expect(finance.updateCategory).toHaveBeenCalledOnceWith({ ...GROCERIES, budget: 250.5 });
    expect(dismiss).toHaveBeenCalled();
  });
});

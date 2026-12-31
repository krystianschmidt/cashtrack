import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { IonicModule, ModalController, PopoverController } from '@ionic/angular';

import { GROCERIES } from '../../../../../../../testing/samples';
import { FinanceService } from '../../../../../../services/finance.service';
import { CreateCategoryModalComponent } from './create-category-modal.component';

describe('CreateCategoryModalComponent', () => {
  let component: CreateCategoryModalComponent;
  let fixture: ComponentFixture<CreateCategoryModalComponent>;
  let finance: jasmine.SpyObj<FinanceService>;
  let modals: jasmine.SpyObj<ModalController>;
  let popovers: jasmine.SpyObj<PopoverController>;

  beforeEach(async () => {
    finance = jasmine.createSpyObj('FinanceService', ['createCategory', 'updateCategory']);
    modals = jasmine.createSpyObj('ModalController', ['dismiss']);
    popovers = jasmine.createSpyObj('PopoverController', ['create']);
    await TestBed.configureTestingModule({
      declarations: [CreateCategoryModalComponent],
      imports: [FormsModule, IonicModule.forRoot()],
      providers: [
        { provide: FinanceService, useValue: finance },
        { provide: ModalController, useValue: modals },
        { provide: PopoverController, useValue: popovers },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateCategoryModalComponent);
    component = fixture.componentInstance;
  });

  it('should create a category', async () => {
    fixture.detectChanges();
    Object.assign(component, { name: 'Fuel', icon: 'car', color: '#FF5733' });
    await component.save();

    expect(finance.createCategory).toHaveBeenCalledOnceWith(
      { name: 'Fuel', icon: 'car', color: '#FF5733', budget: null });
    expect(modals.dismiss).toHaveBeenCalledOnceWith(null, 'saved');
  });

  it('should change a category and keep its budget', async () => {
    fixture.componentRef.setInput('category', GROCERIES);
    fixture.detectChanges();
    component.name = 'Food';
    await component.save();

    expect(finance.updateCategory).toHaveBeenCalledOnceWith({ ...GROCERIES, name: 'Food' });
  });

  it('should stay open if the category could not be saved', async () => {
    finance.createCategory.and.rejectWith(new Error());
    await expectAsync(component.save()).toBeRejected();

    expect(modals.dismiss).not.toHaveBeenCalled();
    expect(component.busy).toBeFalse();
  });

  it('should keep the icon if the user closes the list of icons', async () => {
    const popover = jasmine.createSpyObj('popover', ['present', 'onWillDismiss']);
    popovers.create.and.resolveTo(popover);

    popover.onWillDismiss.and.resolveTo({ data: 'gift' });
    await component.openIconPicker();
    popover.onWillDismiss.and.resolveTo({ data: undefined });
    await component.openIconPicker();

    expect(component.icon).toBe('gift');
  });
});

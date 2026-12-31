import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalController, PopoverController } from '@ionic/angular';

import { GROCERIES } from '../../../../../testing/samples';
import { FinanceService } from '../../../../services/finance.service';
import { EditCategoryComponent } from './edit-category.component';

describe('EditCategoryComponent', () => {
  const finance = { createCategory: vi.fn(), updateCategory: vi.fn() };
  const modals = { dismiss: vi.fn() };
  const popovers = { create: vi.fn() };
  let component: EditCategoryComponent;
  let fixture: ComponentFixture<EditCategoryComponent>;

  beforeEach(() => {
    vi.resetAllMocks();
    TestBed.configureTestingModule({
      providers: [
        { provide: FinanceService, useValue: finance },
        { provide: ModalController, useValue: modals },
        { provide: PopoverController, useValue: popovers },
      ],
    });
    fixture = TestBed.createComponent(EditCategoryComponent);
    component = fixture.componentInstance;
  });

  it('should create a category', async () => {
    component.name.set('Fuel');
    component.icon.set('car');
    component.color.set('#FF5733');
    await component.save();

    expect(finance.createCategory).toHaveBeenCalledExactlyOnceWith(
      { name: 'Fuel', icon: 'car', color: '#FF5733', budget: null });
    expect(modals.dismiss).toHaveBeenCalledExactlyOnceWith(null, 'saved');
  });

  it('should change a category and keep its budget', async () => {
    fixture.componentRef.setInput('category', GROCERIES);
    component.name.set('Food');
    await component.save();

    expect(finance.updateCategory).toHaveBeenCalledExactlyOnceWith({ ...GROCERIES, name: 'Food' });
  });

  it('should stay open if the category could not be saved', async () => {
    finance.createCategory.mockRejectedValue(new Error('No connection'));
    await expect(component.save()).rejects.toThrow('No connection');

    expect(modals.dismiss).not.toHaveBeenCalled();
    expect(component.busy()).toBe(false);
  });

  it('should keep the icon if the user closes the list of icons', async () => {
    const popover = { present: vi.fn(), onWillDismiss: vi.fn() };
    popovers.create.mockResolvedValue(popover);

    popover.onWillDismiss.mockResolvedValue({ data: 'gift' });
    await component.openIconPicker();
    popover.onWillDismiss.mockResolvedValue({ data: undefined });
    await component.openIconPicker();

    expect(component.icon()).toBe('gift');
  });
});

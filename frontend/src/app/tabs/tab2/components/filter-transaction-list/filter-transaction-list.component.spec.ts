import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { Filter } from '../../../../models/filter';
import { FilterTransactionListComponent } from './filter-transaction-list.component';

describe('FilterTransactionListComponent', () => {
  const filter: Filter = { filterBy: 'expense', sortBy: 'highest', category: 'c1' };
  let component: FilterTransactionListComponent;
  let fixture: ComponentFixture<FilterTransactionListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FilterTransactionListComponent],
      imports: [FormsModule, IonicModule.forRoot()],
    }).compileComponents();

    fixture = TestBed.createComponent(FilterTransactionListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    spyOn(component.modal, 'present');
    spyOn(component.modal, 'dismiss');
    component.filter = filter;
  });

  it('should start with the current filter and forget what was not applied', () => {
    component.open();
    expect(component.draft).toEqual(filter);

    component.draft.filterBy = 'income';
    expect(component.filter.filterBy).toBe('expense');
    component.open();
    expect(component.draft).toEqual(filter);
  });

  it('should change the filter when the user applies it', () => {
    const applied = jasmine.createSpy();
    component.filterChange.subscribe(applied);

    component.open();
    component.reset();
    expect(applied).not.toHaveBeenCalled();
    component.apply();

    expect(applied).toHaveBeenCalledOnceWith({ filterBy: 'all', sortBy: 'newest', category: null });
    expect(component.modal.dismiss).toHaveBeenCalled();
  });
});

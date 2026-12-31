import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Filter, NO_FILTER } from '../../../models/filter';
import { TransactionFilterComponent } from './transaction-filter.component';

describe('TransactionFilterComponent', () => {
  const filter: Filter = { filterBy: 'expense', sortBy: 'highest', category: 'c1' };
  let component: TransactionFilterComponent;
  let fixture: ComponentFixture<TransactionFilterComponent>;

  beforeEach(async () => {
    fixture = TestBed.createComponent(TransactionFilterComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('filter', filter);
    await fixture.whenStable();
    vi.spyOn(component.modal(), 'present').mockResolvedValue();
    vi.spyOn(component.modal(), 'dismiss').mockResolvedValue(true);
  });

  it('should start with the current filter and forget what was not applied', async () => {
    await component.open();
    expect(component.draft()).toEqual(filter);

    component.change({ filterBy: 'income' });
    expect(component.draft()).toEqual({ ...filter, filterBy: 'income' });
    expect(component.filter()).toEqual(filter);
    await component.open();
    expect(component.draft()).toEqual(filter);
  });

  it('should change the filter when the user applies it', async () => {
    const applied = vi.fn();
    component.filter.subscribe(applied);

    await component.open();
    component.reset();
    expect(applied).not.toHaveBeenCalled();
    await component.apply();

    expect(applied).toHaveBeenCalledExactlyOnceWith(NO_FILTER);
    expect(component.modal().dismiss).toHaveBeenCalled();
  });
});

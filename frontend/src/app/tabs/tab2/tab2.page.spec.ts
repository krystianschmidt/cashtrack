import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { NO_FILTER } from '../../models/filter';
import { Tab2PageModule } from './tab2.module';
import { Tab2Page } from './tab2.page';

describe('Tab2Page', () => {
  let fixture: ComponentFixture<Tab2Page>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Tab2PageModule, IonicModule.forRoot()],
    }).compileComponents();
    fixture = TestBed.createComponent(Tab2Page);
    fixture.detectChanges();
  });

  it('should render with everything in it', () => {
    expect(fixture.nativeElement.querySelector('transaction-page transaction-list')).toBeTruthy();
  });

  it('should show whether the list can lack transactions', () => {
    const { componentInstance } = fixture;
    expect(componentInstance.isFiltered).toBeFalse();
    componentInstance.filter = { ...NO_FILTER, sortBy: 'oldest' };
    expect(componentInstance.isFiltered).toBeFalse();
    componentInstance.filter = { ...NO_FILTER, category: 'c1' };
    expect(componentInstance.isFiltered).toBeTrue();
  });
});

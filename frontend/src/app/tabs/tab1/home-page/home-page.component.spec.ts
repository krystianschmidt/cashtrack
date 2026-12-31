import { TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { of } from 'rxjs';

import { EXPENSE, REPORT } from '../../../../testing/samples';
import { FinanceService } from '../../../services/finance.service';
import { SharedModule } from '../../../shared/shared.module';
import { HomePageComponent } from './home-page.component';

describe('HomePageComponent', () => {
  it('should show the totals and the transactions of the month', async () => {
    await TestBed.configureTestingModule({
      declarations: [HomePageComponent],
      imports: [SharedModule, IonicModule.forRoot()],
      providers: [{ provide: FinanceService, useValue: { report$: of(REPORT), transactions$: of([EXPENSE]) } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(HomePageComponent);
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('h2')!.textContent).toBe('€2,457.50');
    expect(element.querySelector('#incomes-element')!.textContent).toContain('€2,500.00');
    expect(element.querySelector('#expenses-element')!.textContent).toContain('€42.50');
    expect(element.querySelector('transaction-list')!.textContent).toContain('Weekly shopping');
  });
});

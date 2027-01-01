import { TestBed } from '@angular/core/testing';

import { fakeFinance } from '../../../testing/fake-finance';
import { FinanceService } from '../../services/finance.service';
import { HomePage } from './home.page';

describe('HomePage', () => {
  it('should show the totals and the transactions of the month', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: FinanceService, useValue: fakeFinance() }] });
    const fixture = TestBed.createComponent(HomePage);
    await fixture.whenStable();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('h2')!.textContent).toBe('€2,457.50');
    expect(element.querySelector('.income')!.textContent).toContain('€2,500.00');
    expect(element.querySelector('.expenses')!.textContent).toContain('€42.50');
    expect(element.querySelector('app-transaction-list')!.textContent).toContain('Weekly shopping');
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { fakeFinance } from '../../../testing/fake-finance';
import { FinanceService } from '../../services/finance.service';
import { LoadingComponent } from './loading.component';

describe('LoadingComponent', () => {
  let finance: ReturnType<typeof fakeFinance>;
  let fixture: ComponentFixture<LoadingComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    finance = fakeFinance();
    TestBed.configureTestingModule({ providers: [{ provide: FinanceService, useValue: finance }] });
    fixture = TestBed.createComponent(LoadingComponent);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('should only be visible while data is loading', async () => {
    expect(element.querySelector('ion-progress-bar')).toBeNull();
    finance.isLoading.set(true);
    await fixture.whenStable();
    expect(element.querySelector('ion-progress-bar')).not.toBeNull();
  });

  it('should offer another attempt after an error', async () => {
    finance.hasFailed.set(true);
    await fixture.whenStable();
    expect(element.querySelector('[role=alert]')!.textContent).toContain('Your data could not be loaded.');

    element.querySelector('ion-button')!.click();
    expect(finance.reload).toHaveBeenCalledOnce();
  });
});

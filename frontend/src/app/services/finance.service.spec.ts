import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { EXPENSE, GROCERIES, INCOME, REPORT } from '../../testing/samples';
import { addMonths, FinanceService, toIsoDate } from './finance.service';

describe('FinanceService', () => {
  let finance: FinanceService;
  let api: HttpTestingController;

  beforeEach(() => {
    finance = TestBed.inject(FinanceService);
    api = TestBed.inject(HttpTestingController);
    finance.month$.next('2026-01');
  });

  afterEach(() => api.verify());

  it('should load the transactions of the selected month', () => {
    const received: unknown[] = [];
    finance.transactions$.subscribe(transactions => received.push(transactions));

    api.expectOne('/api/transactions?month=2026-01').flush([EXPENSE]);
    finance.month$.next('2026-02');
    api.expectOne('/api/transactions?month=2026-02').flush([INCOME]);

    expect(received).toEqual([[EXPENSE], [INCOME]]);
  });

  it('should load the data on display again after a change', async () => {
    const received: unknown[] = [];
    finance.report$.subscribe(report => received.push(report));
    api.expectOne('/api/reports/2026-01').flush(null);

    const { category, date, amount, description } = EXPENSE;
    const change = finance.createTransaction({ categoryId: category.id, date, amount, description });
    api.expectOne({ method: 'POST', url: '/api/transactions' }).flush(EXPENSE);
    await change;
    api.expectOne('/api/reports/2026-01').flush(REPORT);

    expect(received).toEqual([null, REPORT]);
  });

  it('should show the month of a saved transaction', async () => {
    finance.transactions$.subscribe();
    api.expectOne('/api/transactions?month=2026-01').flush([]);

    const { category, date, amount, description } = { ...EXPENSE, date: '2025-11-30' };
    const change = finance.updateTransaction('t1', { categoryId: category.id, date, amount, description });
    api.expectOne({ method: 'PUT', url: '/api/transactions/t1' }).flush(EXPENSE);
    await change;

    expect(finance.month$.value).toBe('2025-11');
    api.expectOne('/api/transactions?month=2025-11').flush([]);
  });

  it('should stay in the month after other changes', async () => {
    const change = finance.deleteTransaction('t1');
    finance.month$.next('2026-02');
    api.expectOne({ method: 'DELETE', url: '/api/transactions/t1' }).flush(null);
    await change;

    expect(finance.month$.value).toBe('2026-02');
  });

  it('should drop the data after a failed request and load it with the next one', () => {
    const received: unknown[] = [];
    finance.report$.subscribe(report => received.push(report));

    api.expectOne('/api/reports/2026-01').flush(REPORT);
    finance.month$.next('2026-02');
    api.expectOne('/api/reports/2026-02').flush(null, { status: 500, statusText: 'Internal Server Error' });
    finance.month$.next('2026-01');
    api.expectOne('/api/reports/2026-01').flush(REPORT);

    expect(received).toEqual([REPORT, null, REPORT]);
  });

  it('should ask only once for data that several pages show', () => {
    finance.categories$.subscribe();
    finance.categories$.subscribe();

    api.expectOne('/api/categories').flush([GROCERIES]);
  });

  it('should not keep data that is no longer on display, because the next user may be another one', () => {
    const display = finance.categories$.subscribe();
    api.expectOne('/api/categories').flush([GROCERIES]);
    display.unsubscribe();

    let received: unknown;
    finance.categories$.subscribe(categories => (received = categories));

    expect(received).toBeUndefined();
    api.expectOne('/api/categories').flush([]);
  });
});

describe('addMonths', () => {
  it('should go over the turn of the year in both directions', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01');
    expect(addMonths('2026-01', -1)).toBe('2025-12');
    expect(addMonths('2026-05', -24)).toBe('2024-05');
  });
});

describe('toIsoDate', () => {
  it('should use the local date', () => {
    expect(toIsoDate(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05');
    expect(toIsoDate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});

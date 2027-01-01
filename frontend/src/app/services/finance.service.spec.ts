import { HttpTestingController } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { EXPENSE, GROCERIES, INCOME, REPORT } from '../../testing/samples';
import { Session } from '../models/session';
import { AuthenticationService } from './authentication.service';
import { addMonths, FinanceService, toIsoDate } from './finance.service';

describe('FinanceService', () => {
  const { category, date, amount, description } = EXPENSE;
  const expense = { categoryId: category.id, date, amount, description };
  let finance: FinanceService;
  let api: HttpTestingController;

  beforeEach(() => {
    finance = TestBed.inject(FinanceService);
    api = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    api.verify();
  });

  function signIn(username: string) {
    const session: Session = { step: 'DONE', user: { username, name: username, admin: false } };
    TestBed.inject(AuthenticationService).session.set(session);
  }

  /** The requests that have been sent by now and still wait for an answer. */
  function requests() {
    TestBed.tick();
    return api.match(() => true);
  }

  async function answer(answers: Record<string, unknown> = {}) {
    for (const waiting of requests()) {
      waiting.flush(answers[waiting.request.url] ?? null);
    }
    await TestBed.inject(ApplicationRef).whenStable();
  }

  /** Signs in and shows January. */
  async function start() {
    signIn('jane');
    finance.month.set('2026-01');
    await answer({ '/api/reports/2026-01': REPORT });
  }

  it('should load the data of the user for the selected month', async () => {
    expect(requests()).toEqual([]);

    signIn('jane');
    finance.month.set('2026-01');
    TestBed.tick();
    expect(finance.isLoading()).toBe(true);
    expect(finance.transactions()).toBeUndefined();

    await answer({
      '/api/categories': [GROCERIES],
      '/api/transactions?month=2026-01': [EXPENSE, INCOME],
      '/api/reports/2026-01': REPORT,
    });
    expect(finance.isLoading()).toBe(false);
    expect(finance.categories()).toEqual([GROCERIES]);
    expect(finance.transactions()).toEqual([EXPENSE, INCOME]);
    expect(finance.report()).toEqual(REPORT);
  });

  it('should keep the data on display until the new one has arrived', async () => {
    await start();
    expect(finance.report()).toEqual(REPORT);
    finance.month.set('2026-02');
    TestBed.tick();
    expect(finance.isLoading()).toBe(true);
    expect(finance.report()).toEqual(REPORT);

    const empty = { ...REPORT, categories: [] };
    await answer({ '/api/reports/2026-02': empty });
    expect(finance.report()).toEqual(empty);
  });

  it('should drop the data after a failed request and load it again on demand', async () => {
    await start();
    expect(finance.report()).toEqual(REPORT);
    finance.month.set('2026-02');
    for (const waiting of requests()) {
      waiting.flush(null, { status: 502, statusText: 'Bad Gateway' });
    }
    await TestBed.inject(ApplicationRef).whenStable();
    expect(finance.hasFailed()).toBe(true);
    expect(finance.report()).toBeUndefined();

    finance.reload();
    TestBed.tick();
    expect(finance.hasFailed()).toBe(false);
    await answer({ '/api/reports/2026-02': REPORT });
    expect(finance.report()).toEqual(REPORT);
  });

  it('should never show the data of the previous user', async () => {
    await start();
    expect(finance.report()).toEqual(REPORT);

    TestBed.inject(AuthenticationService).session.set({ step: 'PASSWORD' });
    signIn('john');
    expect(finance.report()).toBeUndefined();
    expect(finance.month()).toBe(toIsoDate(new Date()).slice(0, 7));
    await answer();
  });

  it('should load again after a change and not wait for older answers', async () => {
    await start();
    finance.month.set('2026-02');
    const older = requests();

    const change = finance.createCategory({ name: 'Fuel', icon: 'car', color: '#FF5733', budget: null });
    api.expectOne({ method: 'POST', url: '/api/categories' }).flush(null);
    await change;
    expect(requests().length).toBe(3);
    expect(older.every(request => request.cancelled)).toBe(true);
    expect(finance.month()).toBe('2026-02');
  });

  it('should show the month of a saved transaction', async () => {
    await start();
    const change = finance.updateTransaction('t1', { ...expense, date: '2025-11-30' });
    api.expectOne({ method: 'PUT', url: '/api/transactions/t1' }).flush(null);
    await change;

    expect(finance.month()).toBe('2025-11');
    await answer({ '/api/transactions?month=2025-11': [EXPENSE] });
    expect(finance.transactions()).toEqual([EXPENSE]);
  });

  it('should load again when the app comes back or has a connection again', async () => {
    await start();
    document.dispatchEvent(new Event('visibilitychange'));
    expect(requests().length).toBe(3);
    window.dispatchEvent(new Event('online'));
    expect(requests().length).toBe(3);

    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(requests()).toEqual([]);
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

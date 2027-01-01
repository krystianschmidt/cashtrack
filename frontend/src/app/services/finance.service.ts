import { formatDate } from '@angular/common';
import { HttpClient, HttpContext, httpResource, HttpResourceRef } from '@angular/common/http';
import { computed, inject, linkedSignal, ResourceSnapshot, Service, Signal, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, firstValueFrom, fromEvent, merge, Observable } from 'rxjs';

import { Category } from '../models/category';
import { Report } from '../models/report';
import { Session } from '../models/session';
import { NewTransaction, Transaction } from '../models/transaction';
import { AuthenticationService } from './authentication.service';
import { ERROR_IS_VISIBLE } from './error.interceptor';

/** The local date, such as 2026-12-31. */
export function toIsoDate(date: Date): string {
  return formatDate(date, 'yyyy-MM-dd', 'en-US');
}

/** Such as 2027-01 for 2026-12 and one month later. */
export function addMonths(month: string, count: number): string {
  const [year, number] = month.split('-').map(Number);
  return toIsoDate(new Date(year, number - 1 + count)).slice(0, 7);
}

/** The data of the user who is signed in. After a change, everything loads again. */
@Service()
export class FinanceService {
  private readonly http = inject(HttpClient);
  private readonly session = inject(AuthenticationService).session;
  private readonly reloads = signal(0);
  private readonly resources: HttpResourceRef<unknown>[] = [];

  /** The month that all pages show, such as 2026-12. Every session starts with the current one. */
  readonly month = linkedSignal({ source: this.session, computation: () => toIsoDate(new Date()).slice(0, 7) });

  readonly categories = this.load<Category[]>(() => '/api/categories');
  readonly transactions = this.load<Transaction[]>(() => `/api/transactions?month=${this.month()}`);
  readonly report = this.load<Report>(() => `/api/reports/${this.month()}`);

  readonly isLoading = computed(() => this.resources.some(resource => resource.isLoading()));
  readonly hasFailed = computed(() => this.resources.some(resource => resource.status() === 'error'));

  constructor() {
    // Another device can have changed something while this one was asleep or without a connection
    merge(fromEvent(document, 'visibilitychange'), fromEvent(window, 'online'))
      .pipe(filter(() => !document.hidden), takeUntilDestroyed())
      .subscribe(() => this.reload());
  }

  reload() {
    this.reloads.update(count => count + 1);
  }

  createCategory(category: Omit<Category, 'id'>): Promise<void> {
    return this.change(this.http.post('/api/categories', category));
  }

  updateCategory(category: Category): Promise<void> {
    return this.change(this.http.put(`/api/categories/${category.id}`, category));
  }

  deleteCategory(id: string): Promise<void> {
    return this.change(this.http.delete(`/api/categories/${id}`));
  }

  /** Afterwards, the pages show the month of the transaction. */
  createTransaction(transaction: NewTransaction): Promise<void> {
    return this.change(this.http.post('/api/transactions', transaction), transaction.date.slice(0, 7));
  }

  /** Afterwards, the pages show the month of the transaction. */
  updateTransaction(id: string, transaction: NewTransaction): Promise<void> {
    return this.change(this.http.put(`/api/transactions/${id}`, transaction), transaction.date.slice(0, 7));
  }

  deleteTransaction(id: string): Promise<void> {
    return this.change(this.http.delete(`/api/transactions/${id}`));
  }

  /** All transactions as a CSV file. */
  exportTransactions(): Promise<Blob> {
    return firstValueFrom(this.http.get('/api/transactions/export', { responseType: 'blob' }));
  }

  /** If the request fails, the error interceptor tells the user, and the result is an error as well. */
  private async change(request: Observable<unknown>, month?: string): Promise<void> {
    await firstValueFrom(request);
    this.month.update(selected => month ?? selected);
    this.reload();
  }

  /**
   * The value is undefined as long as it is unknown, and after a failed request, because the previous one can be out of
   * date. While the same user waits for new data, the previous one stays, so that the pages do not flicker.
   */
  private load<T>(url: () => string): Signal<T | undefined> {
    const resource = httpResource<T>(() => {
      this.reloads();
      const context = new HttpContext().set(ERROR_IS_VISIBLE, true);
      return this.session().step === 'DONE' ? { url: url(), context } : undefined;
    });
    this.resources.push(resource);

    return linkedSignal<{ session: Session; now: ResourceSnapshot<T | undefined> }, T | undefined>({
      source: () => ({ session: this.session(), now: resource.snapshot() }),
      computation: ({ session, now }, previous) => {
        if (now.status === 'loading' && previous?.source.session === session) {
          return previous.value;
        }
        return now.status === 'error' ? undefined : now.value;
      },
    });
  }
}

import { formatDate } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { BehaviorSubject, catchError, firstValueFrom, Observable, of, shareReplay, switchMap } from 'rxjs';

import { Category } from '../models/category';
import { Report } from '../models/report';
import { NewTransaction, Transaction } from '../models/transaction';

/** The local date, such as 2026-12-31. */
export function toIsoDate(date: Date): string {
  return formatDate(date, 'yyyy-MM-dd', 'en-US');
}

/** Such as 2027-01 for 2026-12 and one month later. */
export function addMonths(month: string, count: number): string {
  const [year, number] = month.split('-').map(Number);
  return toIsoDate(new Date(year, number - 1 + count)).slice(0, 7);
}

/** The data of the user. After a change, it loads everything again that is on display. */
@Service()
export class FinanceService {
  /** The month that all pages show, such as 2026-12. They load their data for every value, even for the same one. */
  readonly month$ = new BehaviorSubject(toIsoDate(new Date()).slice(0, 7));

  private readonly http = inject(HttpClient);

  readonly categories$ = this.keepUpToDate(() => this.http.get<Category[]>('/api/categories'));
  readonly transactions$ = this.keepUpToDate(month =>
    this.http.get<Transaction[]>('/api/transactions', { params: { month } }));
  readonly report$ = this.keepUpToDate(month => this.http.get<Report>(`/api/reports/${month}`));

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
    this.month$.next(month ?? this.month$.value);
  }

  /** The value is null after a failed request, because the previous data can be out of date. */
  private keepUpToDate<T>(request: (month: string) => Observable<T>): Observable<T | null> {
    return this.month$.pipe(
      switchMap(month => request(month).pipe(catchError(() => of(null)))),
      shareReplay({ bufferSize: 1, refCount: true }),
    );
  }
}

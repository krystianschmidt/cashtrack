import { signal } from '@angular/core';

import { Category } from '../app/models/category';
import { Report } from '../app/models/report';
import { Transaction } from '../app/models/transaction';
import { EXPENSE, GROCERIES, INCOME, REPORT, SALARY } from './samples';

/** Takes the place of the FinanceService. Its data has already arrived. */
export function fakeFinance() {
  return {
    month: signal('2026-01'),
    categories: signal<Category[] | undefined>([GROCERIES, SALARY]),
    transactions: signal<Transaction[] | undefined>([EXPENSE, INCOME]),
    report: signal<Report | undefined>(REPORT),
    isLoading: signal(false),
    hasFailed: signal(false),
    reload: vi.fn(),
    createCategory: vi.fn(),
    updateCategory: vi.fn(),
    deleteCategory: vi.fn(),
    createTransaction: vi.fn(),
    updateTransaction: vi.fn(),
    deleteTransaction: vi.fn(),
    exportTransactions: vi.fn(),
  };
}

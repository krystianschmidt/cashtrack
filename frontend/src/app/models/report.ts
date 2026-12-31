import { Category } from './category';

/** What the user has earned and spent in a month. Expenses are positive here. */
export interface Report {
  income: number;
  expenses: number;
  balance: number;
  categories: CategoryReport[];
}

export interface CategoryReport {
  category: Category;
  income: number;
  expenses: number;
  budgetExceeded: boolean;
}

import { Category } from './category';

export interface Transaction {
  id: string;
  category: Category;
  /** Such as 2026-12-31. */
  date: string;
  /** Negative for expenses, positive for income. */
  amount: number;
  description: string;
}

export interface NewTransaction {
  categoryId: string;
  date: string;
  amount: number;
  description: string;
}

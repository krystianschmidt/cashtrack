import { Category } from '../app/models/category';
import { Report } from '../app/models/report';
import { Transaction } from '../app/models/transaction';

export const GROCERIES: Category = { id: 'c1', name: 'Groceries', icon: 'cart', color: '#26A65B', budget: 300 };
export const SALARY: Category = { id: 'c2', name: 'Salary', icon: 'cash', color: '#1ABC9C', budget: null };

export const EXPENSE: Transaction = {
  id: 't1',
  category: GROCERIES,
  date: '2026-01-15',
  amount: -42.5,
  description: 'Weekly shopping',
};
export const INCOME: Transaction = {
  id: 't2',
  category: SALARY,
  date: '2026-01-02',
  amount: 2500,
  description: 'January',
};

export const REPORT: Report = {
  income: 2500,
  expenses: 42.5,
  balance: 2457.5,
  categories: [
    { category: GROCERIES, income: 0, expenses: 42.5, budgetExceeded: false },
    { category: SALARY, income: 2500, expenses: 0, budgetExceeded: false },
  ],
};

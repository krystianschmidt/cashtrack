import { Routes } from '@angular/router';

import { TabsPage } from './tabs.page';

export default [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      { path: 'home', loadComponent: () => import('./home/home.page').then(m => m.HomePage) },
      {
        path: 'transactions',
        loadComponent: () => import('./transactions/transactions.page').then(m => m.TransactionsPage),
      },
      { path: 'budget', loadComponent: () => import('./budget/budget.page').then(m => m.BudgetPage) },
      { path: 'profile', loadComponent: () => import('./profile/profile.page').then(m => m.ProfilePage) },
      { path: '', redirectTo: '/tabs/home', pathMatch: 'full' },
    ],
  },
  { path: '', redirectTo: '/tabs/home', pathMatch: 'full' },
] satisfies Routes;

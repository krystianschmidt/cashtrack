import { Routes } from '@angular/router';

import { onlyIn } from './authentication/step.guard';

export const routes: Routes = [
  { path: 'auth', loadChildren: () => import('./authentication/auth.routes') },
  { path: '', loadChildren: () => import('./tabs/tabs.routes'), canActivate: [onlyIn('DONE')] },
  { path: '**', redirectTo: '' },
];

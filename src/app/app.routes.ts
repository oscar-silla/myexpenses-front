import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'transactions', pathMatch: 'full' },
  {
    path: 'categories',
    loadChildren: () =>
      import('./features/transactions/presentation/transactions.routes').then(
        (m) => m.categoriesRoutes,
      ),
  },
  {
    path: 'transactions',
    loadChildren: () =>
      import('./features/transactions/presentation/transactions.routes').then(
        (m) => m.transactionsRoutes,
      ),
  },
];

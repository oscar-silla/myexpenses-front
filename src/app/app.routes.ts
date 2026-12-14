import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'movements', pathMatch: 'full' },
  {
    path: 'movements',
    loadChildren: () =>
      import('./features/movements/presentation/movements.routes').then(
        (m) => m.movementsRoutes,
      ),
  },
];

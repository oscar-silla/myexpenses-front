import { Routes } from '@angular/router';
import { GetMovementsUseCase } from '../application/use-cases/get-movements.use-case';
import { MovementsFacade } from '../application/facades/movements.facade';
import { MovementsRepository } from '../domain/ports/movements-repository.port';
import { HttpMovementsRepository } from '../infrastructure/api/http-movements.repository';
import { MovementsPage } from './pages/movements-page/movements-page';

/**
 * Rutas lazy de la feature. Aquí, y solo aquí, se enlaza cada puerto
 * del dominio con su adaptador de infraestructura.
 */
export const movementsRoutes: Routes = [
  {
    path: '',
    component: MovementsPage,
    providers: [
      { provide: MovementsRepository, useClass: HttpMovementsRepository },
      {
        provide: GetMovementsUseCase,
        useFactory: (repository: MovementsRepository) =>
          new GetMovementsUseCase(repository),
        deps: [MovementsRepository],
      },
      MovementsFacade,
    ],
  },
];

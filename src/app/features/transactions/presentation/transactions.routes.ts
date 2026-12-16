import { Routes } from '@angular/router';
import { RegisterTransactionFacade } from '../application/facades/register-transaction.facade';
import { TransactionsFacade } from '../application/facades/transactions.facade';
import { CreateTransactionUseCase } from '../application/use-cases/create-transaction.use-case';
import { GetCategoryBreakdownUseCase } from '../application/use-cases/get-category-breakdown.use-case';
import { GetPeriodSummaryUseCase } from '../application/use-cases/get-period-summary.use-case';
import { GetTransactionsUseCase } from '../application/use-cases/get-transactions.use-case';
import { ListCategoriesUseCase } from '../application/use-cases/list-categories.use-case';
import { CategoriesRepository } from '../domain/ports/categories-repository.port';
import { TransactionStatisticsRepository } from '../domain/ports/transaction-statistics-repository.port';
import { TransactionsRepository } from '../domain/ports/transactions-repository.port';
import { HttpCategoriesRepository } from '../infrastructure/api/http-categories.repository';
import { HttpTransactionStatisticsRepository } from '../infrastructure/api/http-transaction-statistics.repository';
import { HttpTransactionsRepository } from '../infrastructure/api/http-transactions.repository';
import { TransactionsPage } from './pages/transactions-page/transactions-page';

/**
 * Rutas lazy de la feature. Aquí, y solo aquí, se enlaza cada puerto
 * del dominio con su adaptador de infraestructura. La ruta padre aporta
 * los puertos y casos de uso compartidos; cada pantalla aporta su fachada.
 */
export const transactionsRoutes: Routes = [
  {
    path: '',
    providers: [
      { provide: TransactionsRepository, useClass: HttpTransactionsRepository },
      { provide: TransactionStatisticsRepository, useClass: HttpTransactionStatisticsRepository },
      { provide: CategoriesRepository, useClass: HttpCategoriesRepository },
      {
        provide: GetTransactionsUseCase,
        useFactory: (repository: TransactionsRepository) => new GetTransactionsUseCase(repository),
        deps: [TransactionsRepository],
      },
      {
        provide: CreateTransactionUseCase,
        useFactory: (repository: TransactionsRepository) => new CreateTransactionUseCase(repository),
        deps: [TransactionsRepository],
      },
      {
        provide: GetPeriodSummaryUseCase,
        useFactory: (repository: TransactionStatisticsRepository) =>
          new GetPeriodSummaryUseCase(repository),
        deps: [TransactionStatisticsRepository],
      },
      {
        provide: GetCategoryBreakdownUseCase,
        useFactory: (repository: TransactionStatisticsRepository) =>
          new GetCategoryBreakdownUseCase(repository),
        deps: [TransactionStatisticsRepository],
      },
      {
        provide: ListCategoriesUseCase,
        useFactory: (repository: CategoriesRepository) => new ListCategoriesUseCase(repository),
        deps: [CategoriesRepository],
      },
    ],
    children: [
      {
        path: 'new',
        providers: [RegisterTransactionFacade],
        loadComponent: () =>
          import('./pages/register-transaction-page/register-transaction-page').then(
            (m) => m.RegisterTransactionPage,
          ),
      },
      {
        path: '',
        component: TransactionsPage,
        providers: [TransactionsFacade],
      },
    ],
  },
];

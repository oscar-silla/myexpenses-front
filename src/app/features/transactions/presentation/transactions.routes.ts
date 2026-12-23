import { Routes } from '@angular/router';
import { CategoriesFacade } from '../application/facades/categories.facade';
import { EditTransactionFacade } from '../application/facades/edit-transaction.facade';
import { RegisterTransactionFacade } from '../application/facades/register-transaction.facade';
import { TransactionsFacade } from '../application/facades/transactions.facade';
import { CreateCategoryUseCase } from '../application/use-cases/create-category.use-case';
import { CreateTransactionUseCase } from '../application/use-cases/create-transaction.use-case';
import { DeleteCategoryUseCase } from '../application/use-cases/delete-category.use-case';
import { DeleteTransactionUseCase } from '../application/use-cases/delete-transaction.use-case';
import { GetCategoryBreakdownUseCase } from '../application/use-cases/get-category-breakdown.use-case';
import { GetPeriodSummaryUseCase } from '../application/use-cases/get-period-summary.use-case';
import { GetTransactionUseCase } from '../application/use-cases/get-transaction.use-case';
import { GetTransactionsUseCase } from '../application/use-cases/get-transactions.use-case';
import { ListCategoriesUseCase } from '../application/use-cases/list-categories.use-case';
import { ListCategoryActivityUseCase } from '../application/use-cases/list-category-activity.use-case';
import { UpdateCategoryUseCase } from '../application/use-cases/update-category.use-case';
import { UpdateTransactionUseCase } from '../application/use-cases/update-transaction.use-case';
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
const featureProviders = [
  { provide: TransactionsRepository, useClass: HttpTransactionsRepository },
  {
    provide: TransactionStatisticsRepository,
    useClass: HttpTransactionStatisticsRepository,
  },
  { provide: CategoriesRepository, useClass: HttpCategoriesRepository },
  {
    provide: GetTransactionsUseCase,
    useFactory: (repository: TransactionsRepository) =>
      new GetTransactionsUseCase(repository),
    deps: [TransactionsRepository],
  },
  {
    provide: CreateTransactionUseCase,
    useFactory: (repository: TransactionsRepository) =>
      new CreateTransactionUseCase(repository),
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
    useFactory: (repository: CategoriesRepository) =>
      new ListCategoriesUseCase(repository),
    deps: [CategoriesRepository],
  },
  {
    provide: ListCategoryActivityUseCase,
    useFactory: (repository: CategoriesRepository) =>
      new ListCategoryActivityUseCase(repository),
    deps: [CategoriesRepository],
  },
  {
    provide: CreateCategoryUseCase,
    useFactory: (repository: CategoriesRepository) =>
      new CreateCategoryUseCase(repository),
    deps: [CategoriesRepository],
  },
  {
    provide: UpdateCategoryUseCase,
    useFactory: (repository: CategoriesRepository) =>
      new UpdateCategoryUseCase(repository),
    deps: [CategoriesRepository],
  },
  {
    provide: DeleteCategoryUseCase,
    useFactory: (repository: CategoriesRepository) =>
      new DeleteCategoryUseCase(repository),
    deps: [CategoriesRepository],
  },
];

export const transactionsRoutes: Routes = [
  {
    path: '',
    providers: featureProviders,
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
        path: ':id/edit',
        providers: [
          EditTransactionFacade,
          {
            provide: GetTransactionUseCase,
            useFactory: (repository: TransactionsRepository) =>
              new GetTransactionUseCase(repository),
            deps: [TransactionsRepository],
          },
          {
            provide: UpdateTransactionUseCase,
            useFactory: (repository: TransactionsRepository) =>
              new UpdateTransactionUseCase(repository),
            deps: [TransactionsRepository],
          },
          {
            provide: DeleteTransactionUseCase,
            useFactory: (repository: TransactionsRepository) =>
              new DeleteTransactionUseCase(repository),
            deps: [TransactionsRepository],
          },
        ],
        loadComponent: () =>
          import('./pages/edit-transaction-page/edit-transaction-page').then(
            (m) => m.EditTransactionPage,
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

/** Ruta de "Gestión de categorías" (/categories), con los mismos puertos compartidos. */
export const categoriesRoutes: Routes = [
  {
    path: '',
    providers: featureProviders,
    children: [
      {
        path: '',
        providers: [CategoriesFacade],
        loadComponent: () =>
          import('./pages/categories-page/categories-page').then(
            (m) => m.CategoriesPage,
          ),
      },
    ],
  },
];

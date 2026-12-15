import { Routes } from '@angular/router';
import { GetCategoryBreakdownUseCase } from '../application/use-cases/get-category-breakdown.use-case';
import { GetPeriodSummaryUseCase } from '../application/use-cases/get-period-summary.use-case';
import { GetTransactionsUseCase } from '../application/use-cases/get-transactions.use-case';
import { TransactionsFacade } from '../application/facades/transactions.facade';
import { TransactionStatisticsRepository } from '../domain/ports/transaction-statistics-repository.port';
import { TransactionsRepository } from '../domain/ports/transactions-repository.port';
import { HttpTransactionStatisticsRepository } from '../infrastructure/api/http-transaction-statistics.repository';
import { HttpTransactionsRepository } from '../infrastructure/api/http-transactions.repository';
import { TransactionsPage } from './pages/transactions-page/transactions-page';

/**
 * Rutas lazy de la feature. Aquí, y solo aquí, se enlaza cada puerto
 * del dominio con su adaptador de infraestructura.
 */
export const transactionsRoutes: Routes = [
  {
    path: '',
    component: TransactionsPage,
    providers: [
      { provide: TransactionsRepository, useClass: HttpTransactionsRepository },
      { provide: TransactionStatisticsRepository, useClass: HttpTransactionStatisticsRepository },
      {
        provide: GetTransactionsUseCase,
        useFactory: (repository: TransactionsRepository) => new GetTransactionsUseCase(repository),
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
      TransactionsFacade,
    ],
  },
];

import { PeriodSummary } from '../../domain/models/statistics.model';
import { PeriodSelection } from '../../domain/models/transaction-query.model';
import { TransactionStatisticsRepository } from '../../domain/ports/transaction-statistics-repository.port';

/** Caso de uso: ingresos, gastos y saldo de un periodo. */
export class GetPeriodSummaryUseCase {
  constructor(private readonly repository: TransactionStatisticsRepository) {}

  execute(period?: PeriodSelection): Promise<PeriodSummary> {
    return this.repository.getPeriodSummary(period);
  }
}

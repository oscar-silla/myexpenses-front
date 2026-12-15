import { CategoryBreakdown } from '../../domain/models/statistics.model';
import { PeriodSelection } from '../../domain/models/transaction-query.model';
import { TransactionType } from '../../domain/models/transaction.model';
import { TransactionStatisticsRepository } from '../../domain/ports/transaction-statistics-repository.port';

/** Caso de uso: desglose por categoría (ingresos y gastos) de un periodo. */
export class GetCategoryBreakdownUseCase {
  constructor(private readonly repository: TransactionStatisticsRepository) {}

  execute(
    period?: PeriodSelection,
    type?: TransactionType,
  ): Promise<CategoryBreakdown> {
    return this.repository.getCategoryBreakdown(period, type);
  }
}

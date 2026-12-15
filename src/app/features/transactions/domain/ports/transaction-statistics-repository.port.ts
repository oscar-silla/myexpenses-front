import { CategoryBreakdown, PeriodSummary } from '../models/statistics.model';
import { PeriodSelection } from '../models/transaction-query.model';
import { TransactionType } from '../models/transaction.model';

/** Puerto de salida para las estadísticas de periodo (/summary y /by-category). */
export abstract class TransactionStatisticsRepository {
  abstract getPeriodSummary(period?: PeriodSelection): Promise<PeriodSummary>;
  abstract getCategoryBreakdown(
    period?: PeriodSelection,
    type?: TransactionType,
  ): Promise<CategoryBreakdown>;
}

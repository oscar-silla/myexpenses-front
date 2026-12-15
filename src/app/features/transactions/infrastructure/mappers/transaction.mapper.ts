import { Money } from '../../domain/models/money';
import { Transaction, TransactionPage } from '../../domain/models/transaction.model';
import { PeriodSelection, TransactionsQuery } from '../../domain/models/transaction-query.model';
import { TransactionDto, TransactionPageDto } from '../dto/transaction.dto';

/** Traduce entre los DTOs de la API y el modelo de dominio. */
export function transactionDtoToDomain(dto: TransactionDto): Transaction {
  return {
    id: dto.id,
    type: dto.type,
    amount: Money.fromAmount(dto.amount, dto.currency),
    signedAmount: Money.fromAmount(dto.signedAmount, dto.currency),
    description: dto.description,
    date: dto.date,
    category: { ...dto.category },
    createdAt: dto.createdAt,
  };
}

export function transactionPageDtoToDomain(dto: TransactionPageDto): TransactionPage {
  return {
    period: { ...dto.period },
    items: dto.items.map(transactionDtoToDomain),
    page: dto.page,
    size: dto.size,
    totalElements: dto.totalElements,
    totalPages: dto.totalPages,
  };
}

/** Parámetros de periodo de la query string (yearMonth o from+to; nada = mes actual). */
export function periodToParams(period?: PeriodSelection): Record<string, string> {
  if (!period) {
    return {};
  }
  return period.kind === 'month'
    ? { yearMonth: period.yearMonth }
    : { from: period.from, to: period.to };
}

/** Query string completa de GET /transactions. */
export function transactionsQueryToParams(query: TransactionsQuery): Record<string, string> {
  const params: Record<string, string> = periodToParams(query.period);
  if (query.type) {
    params['type'] = query.type;
  }
  if (query.page !== undefined) {
    params['page'] = String(query.page);
  }
  if (query.size !== undefined) {
    params['size'] = String(query.size);
  }
  return params;
}

import { TransactionPage } from '../../domain/models/transaction.model';
import { TransactionsQuery } from '../../domain/models/transaction-query.model';
import { TransactionsRepository } from '../../domain/ports/transactions-repository.port';

/**
 * Caso de uso: obtener una página de transacciones del periodo.
 * El back ya las devuelve ordenadas (fecha desc, createdAt desc, id desc).
 */
export class GetTransactionsUseCase {
  constructor(private readonly repository: TransactionsRepository) {}

  execute(query: TransactionsQuery): Promise<TransactionPage> {
    return this.repository.getTransactions(query);
  }
}

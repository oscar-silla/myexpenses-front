import { Transaction } from '../../domain/models/transaction.model';
import { TransactionUpdate } from '../../domain/models/transaction-update.model';
import { TransactionsRepository } from '../../domain/ports/transactions-repository.port';

/** Caso de uso: reemplazar los datos de un movimiento. */
export class UpdateTransactionUseCase {
  constructor(private readonly repository: TransactionsRepository) {}

  execute(id: string, data: TransactionUpdate): Promise<Transaction> {
    return this.repository.updateTransaction(id, data);
  }
}

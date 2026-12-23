import { Transaction } from '../../domain/models/transaction.model';
import { TransactionsRepository } from '../../domain/ports/transactions-repository.port';

/** Caso de uso: consultar un movimiento por su id. */
export class GetTransactionUseCase {
  constructor(private readonly repository: TransactionsRepository) {}

  execute(id: string): Promise<Transaction> {
    return this.repository.getTransaction(id);
  }
}

import { NewTransaction } from '../../domain/models/new-transaction.model';
import { Transaction } from '../../domain/models/transaction.model';
import { TransactionsRepository } from '../../domain/ports/transactions-repository.port';

/** Caso de uso: registrar un ingreso o un gasto. */
export class CreateTransactionUseCase {
  constructor(private readonly repository: TransactionsRepository) {}

  execute(transaction: NewTransaction): Promise<Transaction> {
    return this.repository.createTransaction(transaction);
  }
}

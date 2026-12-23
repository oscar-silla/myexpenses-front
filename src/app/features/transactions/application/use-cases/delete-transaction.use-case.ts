import { TransactionsRepository } from '../../domain/ports/transactions-repository.port';

/** Caso de uso: borrar un movimiento. */
export class DeleteTransactionUseCase {
  constructor(private readonly repository: TransactionsRepository) {}

  execute(id: string): Promise<void> {
    return this.repository.deleteTransaction(id);
  }
}

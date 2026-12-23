import { NewTransaction } from '../models/new-transaction.model';
import { TransactionUpdate } from '../models/transaction-update.model';
import { Transaction, TransactionPage } from '../models/transaction.model';
import { TransactionsQuery } from '../models/transaction-query.model';

/**
 * Puerto de salida del dominio. La clase abstracta actúa también como
 * token de inyección de Angular, así el dominio no importa @angular/*.
 * La implementación vive en infrastructure/.
 */
export abstract class TransactionsRepository {
  abstract getTransactions(query: TransactionsQuery): Promise<TransactionPage>;

  /** Registra una transacción. Si el back la rechaza lanza `CreateTransactionException`. */
  abstract createTransaction(transaction: NewTransaction): Promise<Transaction>;

  /** Los tres métodos siguientes lanzan `EditTransactionException` si fallan. */
  abstract getTransaction(id: string): Promise<Transaction>;

  abstract updateTransaction(id: string, data: TransactionUpdate): Promise<Transaction>;

  abstract deleteTransaction(id: string): Promise<void>;
}

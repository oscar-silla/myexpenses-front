import { TransactionPage } from '../models/transaction.model';
import { TransactionsQuery } from '../models/transaction-query.model';

/**
 * Puerto de salida del dominio. La clase abstracta actúa también como
 * token de inyección de Angular, así el dominio no importa @angular/*.
 * La implementación vive en infrastructure/.
 */
export abstract class TransactionsRepository {
  abstract getTransactions(query: TransactionsQuery): Promise<TransactionPage>;
}

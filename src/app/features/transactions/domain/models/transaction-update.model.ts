import { NewTransaction } from './new-transaction.model';

/** Datos que reemplazan los de un movimiento existente: la fecha es obligatoria. */
export interface TransactionUpdate extends NewTransaction {
  /** Fecha ISO (yyyy-MM-dd). */
  readonly date: string;
}

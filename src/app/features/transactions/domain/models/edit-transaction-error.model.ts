import { CreateTransactionError } from './create-transaction-error.model';

/** Motivos por los que falla consultar, guardar o borrar un movimiento. */
export type EditTransactionError = CreateTransactionError | { readonly kind: 'not-found' };

/** Excepción que el puerto lanza; envuelve el error de dominio. */
export class EditTransactionException extends Error {
  constructor(readonly error: EditTransactionError) {
    super(`Edit transaction failed: ${error.kind}`);
    this.name = 'EditTransactionException';
  }
}

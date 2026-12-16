/** Campos del formulario que el back puede rechazar. */
export type NewTransactionField = 'type' | 'amount' | 'categoryCode' | 'description' | 'date';

/** Errores de campo con mensaje ya en español. */
export type FieldErrors = Readonly<Partial<Record<NewTransactionField, string>>>;

/** Motivos por los que el back rechaza (o no puede atender) el registro. */
export type CreateTransactionError =
  | { readonly kind: 'validation'; readonly fieldErrors: FieldErrors }
  | { readonly kind: 'category-not-found' }
  | { readonly kind: 'unknown' };

/** Excepción que el puerto lanza al fallar el registro; envuelve el error de dominio. */
export class CreateTransactionException extends Error {
  constructor(readonly error: CreateTransactionError) {
    super(`Create transaction failed: ${error.kind}`);
    this.name = 'CreateTransactionException';
  }
}

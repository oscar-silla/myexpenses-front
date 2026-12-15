import { TransactionType } from './transaction.model';

/**
 * Selección de periodo. `yearMonth` y `from`/`to` son excluyentes en el
 * back; la unión discriminada lo hace imposible de violar. Ausente =
 * mes actual (Europe/Madrid).
 */
export type PeriodSelection =
  | { readonly kind: 'month'; readonly yearMonth: string }
  | { readonly kind: 'range'; readonly from: string; readonly to: string };

/** Filtros de la lista paginada de transacciones. */
export interface TransactionsQuery {
  readonly period?: PeriodSelection;
  readonly type?: TransactionType;
  /** Índice de página, base 0. */
  readonly page?: number;
  readonly size?: number;
}

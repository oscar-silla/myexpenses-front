import { TransactionType } from './transaction.model';

/** Categoría del catálogo del back (GET /categories). */
export interface Category {
  readonly code: string;
  readonly name: string;
  readonly type: TransactionType;
  /** Color hexadecimal (#RRGGBB). */
  readonly color: string;
}

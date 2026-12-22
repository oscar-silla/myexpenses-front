import { TransactionType } from './transaction.model';

/** Longitud máxima del nombre de categoría en el contrato del back. */
export const CATEGORY_NAME_MAX_LENGTH = 60;

/** Alta de categoría: el `code` lo genera el servidor (identidad opaca). */
export interface CreateCategoryCommand {
  readonly name: string;
  readonly type: TransactionType;
  /** Color hexadecimal (#RRGGBB). */
  readonly color: string;
}

/** Modificación de categoría: tipo y `code` son inmutables; al menos un campo. */
export interface UpdateCategoryCommand {
  readonly name?: string;
  readonly color?: string;
}

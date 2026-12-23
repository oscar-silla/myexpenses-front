import { Money } from './money';
import { TransactionType } from './transaction.model';

/** Límites del contrato del back para registrar una transacción. */
export const AMOUNT_MIN = 0.01;
export const AMOUNT_MAX = 999999999.99;
export const DESCRIPTION_MAX_LENGTH = 60;
export const CATEGORY_CODE_MAX_LENGTH = 32;
export const DATE_MIN = '1900-01-01';
export const DATE_MAX = '2100-12-31';

/** Datos para registrar un ingreso o un gasto. */
export interface NewTransaction {
  readonly type: TransactionType;
  /** Magnitud positiva. */
  readonly amount: Money;
  readonly categoryCode: string;
  readonly description: string;
  /** Fecha ISO (yyyy-MM-dd). Si falta, el back usa hoy (Europe/Madrid). */
  readonly date?: string;
}

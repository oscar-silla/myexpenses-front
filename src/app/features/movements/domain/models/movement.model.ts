import { Money } from './money';

export type MovementType = 'income' | 'expense';

/** Entidad de dominio: un ingreso o un gasto registrado. */
export interface Movement {
  readonly id: string;
  readonly type: MovementType;
  readonly amount: Money;
  readonly category: string;
  readonly description: string;
  /** Fecha ISO (yyyy-MM-dd). */
  readonly date: string;
}

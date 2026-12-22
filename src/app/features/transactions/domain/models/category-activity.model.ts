import { Category } from './category.model';
import { Money } from './money';

/** Categoría con su actividad en el periodo consultado (conteo y total del back). */
export interface CategoryActivity {
  readonly category: Category;
  /** Movimientos de la categoría en el periodo, no el total histórico. */
  readonly transactionCount: number;
  readonly total: Money;
}

import { Money } from './money';
import { Period, TransactionType } from './transaction.model';

/** Ingresos, gastos y saldo de un periodo (calculados por el back). */
export interface PeriodSummary {
  readonly period: Period;
  readonly totalIncome: Money;
  /** Magnitud positiva. */
  readonly totalExpense: Money;
  /** Con signo: ingresos - gastos. */
  readonly balance: Money;
}

export interface CategoryBreakdownItem {
  readonly code: string;
  readonly name: string;
  readonly color: string;
  readonly amount: Money;
  /** Un decimal; el grupo suma 100.0. */
  readonly percentage: number;
}

export interface CategoryBreakdownGroup {
  readonly type: TransactionType;
  readonly total: Money;
  readonly categories: readonly CategoryBreakdownItem[];
}

/** Desglose por categoría: un grupo por tipo (ingresos y/o gastos). */
export interface CategoryBreakdown {
  readonly period: Period;
  readonly groups: readonly CategoryBreakdownGroup[];
}

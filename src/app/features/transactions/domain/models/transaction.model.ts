import { Money } from './money';

/** Igual que `TransactionType` del contrato del back. */
export type TransactionType = 'INCOME' | 'EXPENSE';

/** Categoría tal y como viene embebida en una transacción. */
export interface CategoryRef {
  readonly code: string;
  readonly name: string;
  /** Color hexadecimal (#RRGGBB). */
  readonly color: string;
}

/** Periodo cerrado [from, to] devuelto por el back (fechas yyyy-MM-dd). */
export interface Period {
  readonly from: string;
  readonly to: string;
}

/** Entidad de dominio: un ingreso o un gasto registrado. */
export interface Transaction {
  readonly id: string;
  readonly type: TransactionType;
  /** Magnitud positiva. */
  readonly amount: Money;
  /** Positivo para ingresos, negativo para gastos. */
  readonly signedAmount: Money;
  readonly description: string;
  /** Fecha ISO (yyyy-MM-dd). */
  readonly date: string;
  readonly category: CategoryRef;
  /** Instante ISO-8601 de creación. */
  readonly createdAt: string;
}

/** Página de transacciones del periodo, ya ordenada por el back. */
export interface TransactionPage {
  readonly period: Period;
  readonly items: readonly Transaction[];
  /** Índice de página, base 0. */
  readonly page: number;
  readonly size: number;
  readonly totalElements: number;
  readonly totalPages: number;
}

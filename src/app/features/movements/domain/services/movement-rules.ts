import { Money } from '../models/money';
import { Movement } from '../models/movement.model';

/** Importe con signo: positivo para ingresos, negativo para gastos. */
export function signedAmount(movement: Movement): Money {
  return movement.type === 'income'
    ? movement.amount
    : Money.zero().subtract(movement.amount);
}

/** Saldo neto de una lista de movimientos. Regla de negocio pura. */
export function calculateBalance(movements: readonly Movement[]): Money {
  return movements.reduce(
    (balance, movement) => balance.add(signedAmount(movement)),
    Money.zero(),
  );
}

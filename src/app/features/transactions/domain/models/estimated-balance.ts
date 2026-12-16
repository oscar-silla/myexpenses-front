import { Money } from './money';
import { TransactionType } from './transaction.model';

/**
 * Saldo estimado tras registrar un movimiento: el balance del periodo
 * (con signo) más el importe con signo (+ ingreso, - gasto). Aritmética
 * en céntimos; no recalcula nada más del periodo.
 */
export function estimateBalance(balance: Money, type: TransactionType, amount: Money): Money {
  const signed = type === 'INCOME' ? amount.cents : -amount.cents;
  return Money.fromCents(balance.cents + signed, balance.currency);
}

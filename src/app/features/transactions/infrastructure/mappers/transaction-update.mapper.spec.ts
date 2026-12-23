import { Money } from '../../domain/models/money';
import { TransactionUpdate } from '../../domain/models/transaction-update.model';
import { transactionUpdateToRequest } from './transaction-update.mapper';

const data: TransactionUpdate = {
  type: 'EXPENSE',
  amount: Money.fromCents(14230, 'EUR'),
  categoryCode: 'GROCERIES',
  description: 'Compra',
  date: '2026-12-11',
};

describe('transactionUpdateToRequest', () => {
  it('envía todos los campos del contrato y nada más (sin moneda)', () => {
    expect(transactionUpdateToRequest(data)).toStrictEqual({
      type: 'EXPENSE',
      amount: 142.3,
      categoryCode: 'GROCERIES',
      description: 'Compra',
      date: '2026-12-11',
    });
  });

  it.each([
    [1, 0.01],
    [30, 0.3],
    [1999, 19.99],
    [99999999999, 999999999.99],
  ])('convierte %i céntimos en %d', (cents, amount) => {
    expect(
      transactionUpdateToRequest({ ...data, amount: Money.fromCents(cents, 'EUR') }).amount,
    ).toBe(amount);
  });

  it.each(['1900-01-01', '2100-12-31', '2028-02-29'])('copia la fecha %s sin convertirla', (date) => {
    expect(transactionUpdateToRequest({ ...data, date }).date).toBe(date);
  });
});

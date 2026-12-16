import { Money } from '../../domain/models/money';
import { NewTransaction } from '../../domain/models/new-transaction.model';
import { newTransactionToRequest } from './new-transaction.mapper';

const base: NewTransaction = {
  type: 'EXPENSE',
  amount: Money.fromAmount(142.3, 'EUR'),
  categoryCode: 'GROCERIES',
  description: 'Compra Mercadona',
  date: '2026-12-11',
};

describe('newTransactionToRequest', () => {
  it('convierte céntimos a decimal e incluye la fecha', () => {
    expect(newTransactionToRequest(base)).toEqual({
      type: 'EXPENSE',
      amount: 142.3,
      categoryCode: 'GROCERIES',
      description: 'Compra Mercadona',
      date: '2026-12-11',
    });
  });

  it('omite la fecha si no hay', () => {
    const request = newTransactionToRequest({ ...base, date: undefined });
    expect('date' in request).toBe(false);
  });

  it('omite la fecha si está vacía', () => {
    expect('date' in newTransactionToRequest({ ...base, date: '' })).toBe(false);
  });

  it('no arrastra error de coma flotante (0.1 + 0.2)', () => {
    const request = newTransactionToRequest({ ...base, amount: Money.fromAmount(0.1 + 0.2, 'EUR') });
    expect(request.amount).toBe(0.3);
  });

  it('importes con decimales terminan exactos en el request (142.30, 19.99, 0.07)', () => {
    for (const amount of [142.3, 19.99, 0.07]) {
      expect(newTransactionToRequest({ ...base, amount: Money.fromAmount(amount, 'EUR') }).amount).toBe(amount);
    }
  });

  it('no incluye campos inesperados en el cuerpo', () => {
    expect(Object.keys(newTransactionToRequest(base)).sort()).toEqual([
      'amount',
      'categoryCode',
      'date',
      'description',
      'type',
    ]);
  });
});

import { Money } from '../../domain/models/money';
import { TransactionPageDto } from '../dto/transaction.dto';
import {
  periodToParams,
  transactionPageDtoToDomain,
  transactionsQueryToParams,
} from './transaction.mapper';

describe('transaction mapper', () => {
  const dto: TransactionPageDto = {
    period: { from: '2026-12-01', to: '2026-12-31' },
    items: [
      {
        id: '5f3c2a8e-6d1b-4b7e-9a51-2f0c7d1e9b40',
        type: 'EXPENSE',
        amount: 142.3,
        signedAmount: -142.3,
        currency: 'EUR',
        description: 'Compra Mercadona',
        date: '2026-12-11',
        category: { code: 'GROCERIES', name: 'Alimentación', color: '#E07A5F' },
        createdAt: '2026-12-11T10:15:00Z',
      },
    ],
    page: 0,
    size: 20,
    totalElements: 1,
    totalPages: 1,
  };

  it('convierte la página del back a dominio con Money en céntimos y moneda', () => {
    const page = transactionPageDtoToDomain(dto);

    expect(page.totalElements).toBe(1);
    expect(page.items[0].amount).toEqual(Money.fromAmount(142.3, 'EUR'));
    expect(page.items[0].signedAmount.cents).toBe(-14230);
    expect(page.items[0].category.code).toBe('GROCERIES');
  });

  it('traduce el periodo a parámetros excluyentes', () => {
    expect(periodToParams()).toEqual({});
    expect(periodToParams({ kind: 'month', yearMonth: '2026-12' })).toEqual({
      yearMonth: '2026-12',
    });
    expect(periodToParams({ kind: 'range', from: '2026-12-01', to: '2026-12-15' })).toEqual({
      from: '2026-12-01',
      to: '2026-12-15',
    });
  });

  it('incluye tipo y paginación solo si están presentes', () => {
    expect(transactionsQueryToParams({})).toEqual({});
    expect(
      transactionsQueryToParams({
        period: { kind: 'month', yearMonth: '2026-12' },
        type: 'INCOME',
        page: 0,
        size: 50,
      }),
    ).toEqual({ yearMonth: '2026-12', type: 'INCOME', page: '0', size: '50' });
  });
});

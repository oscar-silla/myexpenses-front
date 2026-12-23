import { Money } from '../../domain/models/money';
import { TransactionPage } from '../../domain/models/transaction.model';
import { TransactionsQuery } from '../../domain/models/transaction-query.model';
import { TransactionsRepository } from '../../domain/ports/transactions-repository.port';
import { GetTransactionsUseCase } from './get-transactions.use-case';

const page: TransactionPage = {
  period: { from: '2026-12-01', to: '2026-12-31' },
  items: [
    {
      id: '5f3c2a8e-6d1b-4b7e-9a51-2f0c7d1e9b40',
      type: 'EXPENSE',
      amount: Money.fromAmount(142.3, 'EUR'),
      signedAmount: Money.fromAmount(-142.3, 'EUR'),
      description: 'Compra Mercadona',
      date: '2026-12-11',
      category: { code: 'GROCERIES', name: 'Alimentación', color: '#E07A5F' },
      createdAt: '2026-12-11T10:15:00Z',
    },
  ],
  page: 1,
  size: 20,
  totalElements: 21,
  totalPages: 2,
};

describe('GetTransactionsUseCase', () => {
  it('delega en el puerto con la query y conserva el orden y la paginación del back', async () => {
    const received: TransactionsQuery[] = [];
    const repository: TransactionsRepository = {
      getTransactions: async (query) => {
        received.push(query);
        return page;
      },
      createTransaction: async () => Promise.reject(new Error('unused')),
      getTransaction: async () => Promise.reject(new Error('unused')),
      updateTransaction: async () => Promise.reject(new Error('unused')),
      deleteTransaction: async () => Promise.reject(new Error('unused')),
    };
    const query: TransactionsQuery = {
      period: { kind: 'month', yearMonth: '2026-12' },
      type: 'EXPENSE',
      page: 1,
    };

    const result = await new GetTransactionsUseCase(repository).execute(query);

    expect(received).toEqual([query]);
    expect(result).toBe(page);
  });
});

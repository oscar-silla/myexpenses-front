import { EditTransactionException } from '../../domain/models/edit-transaction-error.model';
import { Money } from '../../domain/models/money';
import { Transaction } from '../../domain/models/transaction.model';
import { TransactionsRepository } from '../../domain/ports/transactions-repository.port';
import { GetTransactionUseCase } from './get-transaction.use-case';

const stored: Transaction = {
  id: 'abc',
  type: 'EXPENSE',
  amount: Money.fromAmount(10, 'EUR'),
  signedAmount: Money.fromAmount(-10, 'EUR'),
  description: 'Compra',
  date: '2026-12-11',
  category: { code: 'GROCERIES', name: 'Alimentación', color: '#E07A5F' },
  createdAt: '2026-12-11T10:00:00Z',
};

describe('GetTransactionUseCase', () => {
  it('pide al puerto el id recibido y devuelve su transacción', async () => {
    const getTransaction = vi.fn(async () => stored);
    const useCase = new GetTransactionUseCase({ getTransaction } as unknown as TransactionsRepository);

    await expect(useCase.execute('abc')).resolves.toBe(stored);
    expect(getTransaction).toHaveBeenCalledExactlyOnceWith('abc');
  });

  it('propaga el error del puerto', async () => {
    const failure = new EditTransactionException({ kind: 'not-found' });
    const useCase = new GetTransactionUseCase({
      getTransaction: async () => Promise.reject(failure),
    } as unknown as TransactionsRepository);

    await expect(useCase.execute('abc')).rejects.toBe(failure);
  });
});

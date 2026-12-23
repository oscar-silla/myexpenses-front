import { EditTransactionException } from '../../domain/models/edit-transaction-error.model';
import { Money } from '../../domain/models/money';
import { TransactionUpdate } from '../../domain/models/transaction-update.model';
import { Transaction } from '../../domain/models/transaction.model';
import { TransactionsRepository } from '../../domain/ports/transactions-repository.port';
import { UpdateTransactionUseCase } from './update-transaction.use-case';

const data: TransactionUpdate = {
  type: 'INCOME',
  amount: Money.fromAmount(10, 'EUR'),
  categoryCode: 'SALARY',
  description: 'Nómina',
  date: '2026-12-11',
};

describe('UpdateTransactionUseCase', () => {
  it('pasa id y datos al puerto y devuelve la transacción actualizada', async () => {
    const updated = { id: 'abc' } as Transaction;
    const updateTransaction = vi.fn(async () => updated);
    const useCase = new UpdateTransactionUseCase({
      updateTransaction,
    } as unknown as TransactionsRepository);

    await expect(useCase.execute('abc', data)).resolves.toBe(updated);
    expect(updateTransaction).toHaveBeenCalledExactlyOnceWith('abc', data);
  });

  it('propaga el error del puerto', async () => {
    const failure = new EditTransactionException({ kind: 'unknown' });
    const useCase = new UpdateTransactionUseCase({
      updateTransaction: async () => Promise.reject(failure),
    } as unknown as TransactionsRepository);

    await expect(useCase.execute('abc', data)).rejects.toBe(failure);
  });
});

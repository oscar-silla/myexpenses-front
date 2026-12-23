import { EditTransactionException } from '../../domain/models/edit-transaction-error.model';
import { TransactionsRepository } from '../../domain/ports/transactions-repository.port';
import { DeleteTransactionUseCase } from './delete-transaction.use-case';

describe('DeleteTransactionUseCase', () => {
  it('borra en el puerto el id recibido', async () => {
    const deleteTransaction = vi.fn(async () => undefined);
    const useCase = new DeleteTransactionUseCase({
      deleteTransaction,
    } as unknown as TransactionsRepository);

    await expect(useCase.execute('abc')).resolves.toBeUndefined();
    expect(deleteTransaction).toHaveBeenCalledExactlyOnceWith('abc');
  });

  it('propaga el error del puerto', async () => {
    const failure = new EditTransactionException({ kind: 'not-found' });
    const useCase = new DeleteTransactionUseCase({
      deleteTransaction: async () => Promise.reject(failure),
    } as unknown as TransactionsRepository);

    await expect(useCase.execute('abc')).rejects.toBe(failure);
  });
});

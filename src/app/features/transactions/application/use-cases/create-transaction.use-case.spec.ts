import { CreateTransactionException } from '../../domain/models/create-transaction-error.model';
import { Money } from '../../domain/models/money';
import { NewTransaction } from '../../domain/models/new-transaction.model';
import { Transaction } from '../../domain/models/transaction.model';
import { TransactionsRepository } from '../../domain/ports/transactions-repository.port';
import { CreateTransactionUseCase } from './create-transaction.use-case';

const input: NewTransaction = {
  type: 'EXPENSE',
  amount: Money.fromAmount(142.3, 'EUR'),
  categoryCode: 'GROCERIES',
  description: 'Compra Mercadona',
  date: '2026-12-11',
};

const created: Transaction = {
  id: '5f3c2a8e-6d1b-4b7e-9a51-2f0c7d1e9b40',
  type: 'EXPENSE',
  amount: input.amount,
  signedAmount: Money.fromAmount(-142.3, 'EUR'),
  description: input.description,
  date: '2026-12-11',
  category: { code: 'GROCERIES', name: 'Alimentación', color: '#E07A5F' },
  createdAt: '2026-12-11T10:15:00Z',
};

function repositoryWith(createTransaction: TransactionsRepository['createTransaction']): TransactionsRepository {
  const unused = async () => Promise.reject(new Error('unused'));
  return {
    getTransactions: unused,
    createTransaction,
    getTransaction: unused,
    updateTransaction: unused,
    deleteTransaction: unused,
  };
}

describe('CreateTransactionUseCase', () => {
  it('delega en el puerto con la transacción y devuelve la creada', async () => {
    const createTransaction = vi.fn(async () => created);

    const result = await new CreateTransactionUseCase(repositoryWith(createTransaction)).execute(input);

    expect(createTransaction).toHaveBeenCalledWith(input);
    expect(result).toBe(created);
  });

  it('propaga el error del puerto', async () => {
    const error = new CreateTransactionException({ kind: 'category-not-found' });
    const useCase = new CreateTransactionUseCase(repositoryWith(async () => Promise.reject(error)));

    await expect(useCase.execute(input)).rejects.toBe(error);
  });
});

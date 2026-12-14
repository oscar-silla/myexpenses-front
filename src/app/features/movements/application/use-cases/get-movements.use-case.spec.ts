import { Money } from '../../domain/models/money';
import { Movement } from '../../domain/models/movement.model';
import { MovementsRepository } from '../../domain/ports/movements-repository.port';
import { GetMovementsUseCase } from './get-movements.use-case';

function movement(id: string, date: string): Movement {
  return {
    id,
    type: 'expense',
    amount: Money.fromEuros(10),
    category: 'Alimentación',
    description: 'Compra',
    date,
  };
}

describe('GetMovementsUseCase', () => {
  it('devuelve los movimientos ordenados por fecha descendente', async () => {
    const repository: MovementsRepository = {
      getMovements: async () => [
        movement('1', '2026-12-01'),
        movement('2', '2026-12-11'),
        movement('3', '2026-12-05'),
      ],
    };

    const result = await new GetMovementsUseCase(repository).execute();

    expect(result.map((m) => m.id)).toEqual(['2', '3', '1']);
  });
});

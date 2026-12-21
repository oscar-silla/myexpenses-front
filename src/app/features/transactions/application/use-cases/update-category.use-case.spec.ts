import { CategoriesRepository } from '../../domain/ports/categories-repository.port';
import { UpdateCategoryUseCase } from './update-category.use-case';

describe('UpdateCategoryUseCase', () => {
  it('delega tipo, código y comando en el puerto', async () => {
    const update = vi.fn(async () => ({ code: 'abc', name: 'Salud', type: 'EXPENSE' as const, color: '#22553B' }));
    const repository = { update } as unknown as CategoriesRepository;
    await new UpdateCategoryUseCase(repository).execute('EXPENSE', 'abc', { name: 'Salud' });
    expect(update).toHaveBeenCalledWith('EXPENSE', 'abc', { name: 'Salud' });
  });
});

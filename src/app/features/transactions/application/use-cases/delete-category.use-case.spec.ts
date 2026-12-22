import { CategoriesRepository } from '../../domain/ports/categories-repository.port';
import { DeleteCategoryUseCase } from './delete-category.use-case';

describe('DeleteCategoryUseCase', () => {
  it('delega el borrado con el flag de movimientos', async () => {
    const del = vi.fn(async () => undefined);
    const repository = { delete: del } as unknown as CategoriesRepository;
    await new DeleteCategoryUseCase(repository).execute('EXPENSE', 'abc', true);
    expect(del).toHaveBeenCalledWith('EXPENSE', 'abc', true);
  });
});

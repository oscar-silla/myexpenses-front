import { Category } from '../../domain/models/category.model';
import { CategoriesRepository } from '../../domain/ports/categories-repository.port';
import { CreateCategoryUseCase } from './create-category.use-case';

describe('CreateCategoryUseCase', () => {
  it('delega el comando en el puerto y devuelve la categoría creada', async () => {
    const created: Category = { code: 'abc', name: 'Salud', type: 'EXPENSE', color: '#4E8264' };
    const create = vi.fn(async () => created);
    const repository = { create } as unknown as CategoriesRepository;
    const command = { name: 'Salud', type: 'EXPENSE' as const, color: '#4E8264' };
    await expect(new CreateCategoryUseCase(repository).execute(command)).resolves.toBe(created);
    expect(create).toHaveBeenCalledWith(command);
  });
});

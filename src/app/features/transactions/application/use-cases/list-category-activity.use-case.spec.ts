import { CategoriesRepository } from '../../domain/ports/categories-repository.port';
import { ListCategoryActivityUseCase } from './list-category-activity.use-case';

describe('ListCategoryActivityUseCase', () => {
  it('delega en el puerto con el periodo indicado', async () => {
    const listActivity = vi.fn(async () => []);
    const repository = { listActivity } as unknown as CategoriesRepository;
    await new ListCategoryActivityUseCase(repository).execute({ kind: 'month', yearMonth: '2026-12' });
    expect(listActivity).toHaveBeenCalledWith({ kind: 'month', yearMonth: '2026-12' });
  });

  it('propaga el error del puerto', async () => {
    const repository = {
      listActivity: async () => Promise.reject(new Error('boom')),
    } as unknown as CategoriesRepository;
    await expect(new ListCategoryActivityUseCase(repository).execute()).rejects.toThrow('boom');
  });
});

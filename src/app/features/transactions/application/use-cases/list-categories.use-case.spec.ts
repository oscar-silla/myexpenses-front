import { Category } from '../../domain/models/category.model';
import { CategoriesRepository } from '../../domain/ports/categories-repository.port';
import { ListCategoriesUseCase } from './list-categories.use-case';

const categories: Category[] = [
  { code: 'GROCERIES', name: 'Alimentación', type: 'EXPENSE', color: '#E07A5F' },
];

describe('ListCategoriesUseCase', () => {
  it('delega en el puerto con el tipo indicado', async () => {
    const received: (string | undefined)[] = [];
    const repository = {
      list: async (type?: string) => {
        received.push(type);
        return categories;
      },
    } as unknown as CategoriesRepository;

    const result = await new ListCategoriesUseCase(repository).execute('EXPENSE');

    expect(received).toEqual(['EXPENSE']);
    expect(result).toBe(categories);
  });

  it('sin tipo delega sin filtro', async () => {
    const list = vi.fn(async () => categories);
    await new ListCategoriesUseCase({ list } as unknown as CategoriesRepository).execute();
    expect(list).toHaveBeenCalledWith(undefined);
  });

  it('propaga el error del puerto', async () => {
    const repository = {
      list: async () => Promise.reject(new Error('boom')),
    } as unknown as CategoriesRepository;
    await expect(new ListCategoriesUseCase(repository).execute()).rejects.toThrow('boom');
  });
});

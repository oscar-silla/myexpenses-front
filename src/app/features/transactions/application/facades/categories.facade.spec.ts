import { TestBed } from '@angular/core/testing';
import { CategoryActivity } from '../../domain/models/category-activity.model';
import { CategoryException } from '../../domain/models/category-error.model';
import { Category } from '../../domain/models/category.model';
import { Money } from '../../domain/models/money';
import { CreateCategoryUseCase } from '../use-cases/create-category.use-case';
import { DeleteCategoryUseCase } from '../use-cases/delete-category.use-case';
import { ListCategoryActivityUseCase } from '../use-cases/list-category-activity.use-case';
import { UpdateCategoryUseCase } from '../use-cases/update-category.use-case';
import { CategoriesFacade } from './categories.facade';

const expense: Category = { code: 'GROCERIES', name: 'Alimentación', type: 'EXPENSE', color: '#C85A42' };
const income: Category = { code: 'SALARY', name: 'Nómina', type: 'INCOME', color: '#22553B' };
const activities: CategoryActivity[] = [
  { category: expense, transactionCount: 2, total: Money.fromAmount(355.8, 'EUR') },
  { category: income, transactionCount: 1, total: Money.fromAmount(2650, 'EUR') },
];

describe('CategoriesFacade', () => {
  let facade: CategoriesFacade;
  let listActivity: ReturnType<typeof vi.fn>;
  let create: ReturnType<typeof vi.fn>;
  let update: ReturnType<typeof vi.fn>;
  let del: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    listActivity = vi.fn(async () => activities);
    create = vi.fn(async () => expense);
    update = vi.fn(async () => expense);
    del = vi.fn(async () => undefined);
    TestBed.configureTestingModule({
      providers: [
        CategoriesFacade,
        { provide: ListCategoryActivityUseCase, useValue: { execute: listActivity } },
        { provide: CreateCategoryUseCase, useValue: { execute: create } },
        { provide: UpdateCategoryUseCase, useValue: { execute: update } },
        { provide: DeleteCategoryUseCase, useValue: { execute: del } },
      ],
    });
    facade = TestBed.inject(CategoriesFacade);
  });

  it('carga la actividad y filtra por la pestaña de gastos', async () => {
    await facade.load();
    expect(facade.visibleActivities().map((a) => a.category.code)).toEqual(['GROCERIES']);
    expect(facade.expenseCount()).toBe(1);
    expect(facade.incomeCount()).toBe(1);
    facade.selectType('INCOME');
    expect(facade.visibleActivities().map((a) => a.category.code)).toEqual(['SALARY']);
  });

  it('error de carga deja mensaje en español', async () => {
    listActivity.mockRejectedValueOnce(new Error('boom'));
    await facade.load();
    expect(facade.error()).toContain('No se han podido cargar');
  });

  it('crear recarga la lista y cambia a la pestaña del tipo creado', async () => {
    await facade.load();
    const ok = await facade.create({ name: 'Freelance', type: 'INCOME', color: '#4E8264' });
    expect(ok).toBe(true);
    expect(facade.type()).toBe('INCOME');
    expect(listActivity).toHaveBeenCalledTimes(2);
  });

  it('nombre duplicado se muestra como error del campo nombre', async () => {
    create.mockRejectedValueOnce(new CategoryException({ kind: 'already-exists' }));
    const ok = await facade.create({ name: 'Alimentación', type: 'EXPENSE', color: '#C85A42' });
    expect(ok).toBe(false);
    expect(facade.fieldErrors().name).toContain('Ya existe');
  });

  it('borrar en uso devuelve in-use sin recargar; con flag borra y recarga', async () => {
    await facade.load();
    del.mockRejectedValueOnce(new CategoryException({ kind: 'in-use' }));
    await expect(facade.delete(expense, false)).resolves.toBe('in-use');
    await expect(facade.delete(expense, true)).resolves.toBe('deleted');
    expect(del).toHaveBeenLastCalledWith('EXPENSE', 'GROCERIES', true);
  });
});

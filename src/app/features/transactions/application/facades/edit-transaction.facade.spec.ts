import { TestBed } from '@angular/core/testing';
import { Category } from '../../domain/models/category.model';
import {
  EditTransactionError,
  EditTransactionException,
} from '../../domain/models/edit-transaction-error.model';
import { Money } from '../../domain/models/money';
import { TransactionUpdate } from '../../domain/models/transaction-update.model';
import { Transaction, TransactionType } from '../../domain/models/transaction.model';
import { DeleteTransactionUseCase } from '../use-cases/delete-transaction.use-case';
import { GetTransactionUseCase } from '../use-cases/get-transaction.use-case';
import { ListCategoriesUseCase } from '../use-cases/list-categories.use-case';
import { UpdateTransactionUseCase } from '../use-cases/update-transaction.use-case';
import { EditTransactionFacade } from './edit-transaction.facade';

const ID = '3f2b8c1a-9d4e-4f6a-8b2c-1a2b3c4d5e6f';
const OTHER_ID = '11111111-2222-3333-4444-555555555555';

const stored: Transaction = {
  id: ID,
  type: 'EXPENSE',
  amount: Money.fromAmount(10, 'EUR'),
  signedAmount: Money.fromAmount(-10, 'EUR'),
  description: 'Compra',
  date: '2026-12-11',
  category: { code: 'GROCERIES', name: 'Alimentación', color: '#E07A5F' },
  createdAt: '2026-12-11T10:00:00Z',
};

const data: TransactionUpdate = {
  type: 'EXPENSE',
  amount: Money.fromAmount(20, 'EUR'),
  categoryCode: 'GROCERIES',
  description: 'Compra editada',
  date: '2026-12-12',
};

const expense: Category[] = [
  { code: 'GROCERIES', name: 'Alimentación', type: 'EXPENSE', color: '#E07A5F' },
];
const income: Category[] = [{ code: 'SALARY', name: 'Nómina', type: 'INCOME', color: '#22553B' }];

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const failure = (error: EditTransactionError) => new EditTransactionException(error);

describe('EditTransactionFacade', () => {
  const get = vi.fn<(id: string) => Promise<Transaction>>();
  const update = vi.fn<(id: string, value: TransactionUpdate) => Promise<Transaction>>();
  const remove = vi.fn<(id: string) => Promise<void>>();
  const list = vi.fn<(type?: TransactionType) => Promise<readonly Category[]>>();
  let facade: EditTransactionFacade;

  beforeEach(() => {
    vi.resetAllMocks();
    get.mockResolvedValue(stored);
    update.mockResolvedValue({ ...stored, description: 'Compra editada' });
    remove.mockResolvedValue();
    list.mockImplementation(async (type) => (type === 'INCOME' ? income : expense));
    TestBed.configureTestingModule({
      providers: [
        EditTransactionFacade,
        { provide: GetTransactionUseCase, useValue: { execute: get } },
        { provide: UpdateTransactionUseCase, useValue: { execute: update } },
        { provide: DeleteTransactionUseCase, useValue: { execute: remove } },
        { provide: ListCategoriesUseCase, useValue: { execute: list } },
      ],
    });
    facade = TestBed.inject(EditTransactionFacade);
  });

  describe('carga', () => {
    it('carga el movimiento y después las categorías de su tipo', async () => {
      get.mockResolvedValue({ ...stored, type: 'INCOME' });

      const loading = facade.start(ID);
      expect(facade.loading()).toBe(true);
      expect(facade.canSubmit()).toBe(false);
      await loading;

      expect(get).toHaveBeenCalledExactlyOnceWith(ID);
      expect(list).toHaveBeenCalledExactlyOnceWith('INCOME');
      expect(facade.type()).toBe('INCOME');
      expect(facade.categories()).toEqual(income);
      expect(facade.loading()).toBe(false);
      expect(facade.canSubmit()).toBe(true);
    });

    it.each(['', 'abc', '../categories', `${ID}/x`, `${ID}0`])(
      'un id no UUID (%j) no llama a la API',
      async (id) => {
        await facade.start(id);

        expect(get).not.toHaveBeenCalled();
        expect(list).not.toHaveBeenCalled();
        expect(facade.notFound()).toBe('Este movimiento no existe.');
        await expect(facade.save(data)).resolves.toBe(false);
        await expect(facade.remove()).resolves.toBe(false);
        expect(update).not.toHaveBeenCalled();
        expect(remove).not.toHaveBeenCalled();
      },
    );

    it('acepta un UUID en mayúsculas', async () => {
      await facade.start(ID.toUpperCase());
      expect(get).toHaveBeenCalledWith(ID.toUpperCase());
    });

    it.each<EditTransactionError>([
      { kind: 'not-found' },
      { kind: 'validation', fieldErrors: {} },
    ])('404 y 400 ($kind) se muestran como inexistente, sin error reintentable', async (error) => {
      get.mockRejectedValue(failure(error));

      await facade.start(ID);

      expect(facade.notFound()).toBe('Este movimiento no existe.');
      expect(facade.loadError()).toBeNull();
      expect(facade.loading()).toBe(false);
      expect(list).not.toHaveBeenCalled();
    });

    it('un 500 permite reintentar y el reintento limpia el error', async () => {
      get.mockRejectedValueOnce(failure({ kind: 'unknown' }));
      await facade.start(ID);
      expect(facade.loadError()).toBe('No se ha podido cargar el movimiento.');
      expect(facade.notFound()).toBeNull();
      expect(facade.canSubmit()).toBe(false);

      await facade.retryLoad();

      expect(facade.loadError()).toBeNull();
      expect(facade.transaction()).toEqual(stored);
    });

    it('un error que no es de dominio también es reintentable', async () => {
      get.mockRejectedValue(new TypeError('boom'));
      await facade.start(ID);
      expect(facade.loadError()).toBe('No se ha podido cargar el movimiento.');
    });

    it('no reintenta mientras ya está cargando', async () => {
      get.mockReturnValue(deferred<Transaction>().promise);
      void facade.start(ID);

      await facade.retryLoad();

      expect(get).toHaveBeenCalledTimes(1);
    });
  });

  describe('respuestas tardías y reapertura', () => {
    it('ignora la carga tardía de otro id', async () => {
      const slow = deferred<Transaction>();
      get.mockReturnValueOnce(slow.promise);
      const first = facade.start(ID);
      get.mockResolvedValueOnce({ ...stored, id: OTHER_ID, description: 'Otro' });
      await facade.start(OTHER_ID);

      slow.resolve(stored);
      await first;

      expect(facade.transaction()?.id).toBe(OTHER_ID);
      expect(facade.loading()).toBe(false);
      expect(list).toHaveBeenCalledTimes(1);
    });

    it('ignora el error tardío de otro id', async () => {
      const slow = deferred<Transaction>();
      get.mockReturnValueOnce(slow.promise);
      const first = facade.start(ID);
      await facade.start(OTHER_ID);

      slow.reject(failure({ kind: 'not-found' }));
      await first;

      expect(facade.notFound()).toBeNull();
      expect(facade.loadError()).toBeNull();
    });

    it('un guardado tardío no pisa la sesión nueva', async () => {
      await facade.start(ID);
      const slow = deferred<Transaction>();
      update.mockReturnValueOnce(slow.promise);
      const saving = facade.save(data);
      get.mockResolvedValue({ ...stored, id: OTHER_ID });
      await facade.start(OTHER_ID);

      slow.resolve({ ...stored, description: 'tardío' });

      await expect(saving).resolves.toBe(false);
      expect(facade.transaction()?.id).toBe(OTHER_ID);
      expect(facade.success()).toBe(false);
      expect(facade.busy()).toBe(false);
    });

    it('un borrado tardío no marca la sesión nueva como borrada', async () => {
      await facade.start(ID);
      const slow = deferred<void>();
      remove.mockReturnValueOnce(slow.promise);
      const removing = facade.remove();
      await facade.start(OTHER_ID);

      slow.resolve();

      await expect(removing).resolves.toBe(false);
      expect(facade.busy()).toBe(false);
    });

    it('al reabrir se reinicia el estado (éxito, errores y borrado)', async () => {
      await facade.start(ID);
      await facade.save(data);
      await facade.remove();
      expect(facade.busy()).toBe(true);

      const reopening = facade.start(ID);

      expect(facade.transaction()).toBeNull();
      expect(facade.success()).toBe(false);
      expect(facade.busy()).toBe(false);
      expect(facade.formError()).toBeNull();
      expect(facade.fieldErrors()).toEqual({});
      expect(facade.categories()).toEqual([]);
      await reopening;
    });
  });

  describe('categorías', () => {
    it('cambiar de tipo vacía la lista y gana la última petición', async () => {
      await facade.start(ID);
      const slowIncome = deferred<readonly Category[]>();
      list.mockReturnValueOnce(slowIncome.promise);
      const first = facade.selectType('INCOME');
      expect(facade.categories()).toEqual([]);
      expect(facade.categoriesLoading()).toBe(true);
      expect(facade.canSubmit()).toBe(false);
      await facade.selectType('EXPENSE');

      slowIncome.resolve(income);
      await first;

      expect(facade.type()).toBe('EXPENSE');
      expect(facade.categories()).toEqual(expense);
      expect(facade.categoriesLoading()).toBe(false);
    });

    it('elegir el mismo tipo no recarga', async () => {
      await facade.start(ID);
      await facade.selectType('EXPENSE');
      expect(list).toHaveBeenCalledTimes(1);
    });

    it('un fallo bloquea el guardado y el reintento lo recupera', async () => {
      list.mockRejectedValueOnce(new Error('boom'));
      await facade.start(ID);
      expect(facade.categoriesError()).toBe('No se han podido cargar las categorías.');
      expect(facade.canSubmit()).toBe(false);

      await facade.reloadCategories();

      expect(facade.categoriesError()).toBeNull();
      expect(facade.categories()).toEqual(expense);
      expect(facade.canSubmit()).toBe(true);
    });

    it('un catálogo vacío impide guardar pero no borrar', async () => {
      list.mockResolvedValue([]);
      await facade.start(ID);

      expect(facade.canSubmit()).toBe(false);
      await expect(facade.remove()).resolves.toBe(true);
    });
  });

  describe('guardar y borrar', () => {
    beforeEach(() => facade.start(ID));

    it('guardar envía id y datos y actualiza el movimiento', async () => {
      await expect(facade.save(data)).resolves.toBe(true);

      expect(update).toHaveBeenCalledExactlyOnceWith(ID, data);
      expect(facade.transaction()?.description).toBe('Compra editada');
      expect(facade.success()).toBe(true);
      expect(facade.saving()).toBe(false);
    });

    it('borrar deja la fachada ocupada y un segundo borrado no llama', async () => {
      await expect(facade.remove()).resolves.toBe(true);
      await expect(facade.remove()).resolves.toBe(false);
      await expect(facade.save(data)).resolves.toBe(false);

      expect(remove).toHaveBeenCalledExactlyOnceWith(ID);
      expect(update).not.toHaveBeenCalled();
      expect(facade.busy()).toBe(true);
    });

    it('durante un guardado se ignoran borrar, otro guardado y cambiar de tipo', async () => {
      const slow = deferred<Transaction>();
      update.mockReturnValueOnce(slow.promise);
      const saving = facade.save(data);
      expect(facade.saving()).toBe(true);

      await expect(facade.remove()).resolves.toBe(false);
      await expect(facade.save(data)).resolves.toBe(false);
      await facade.selectType('INCOME');
      slow.resolve(stored);
      await saving;

      expect(remove).not.toHaveBeenCalled();
      expect(update).toHaveBeenCalledTimes(1);
      expect(facade.type()).toBe('EXPENSE');
    });

    it('durante un borrado se ignoran guardar y un segundo borrado', async () => {
      const slow = deferred<void>();
      remove.mockReturnValueOnce(slow.promise);
      const removing = facade.remove();
      expect(facade.deleting()).toBe(true);

      await expect(facade.save(data)).resolves.toBe(false);
      await expect(facade.remove()).resolves.toBe(false);
      slow.resolve();
      await removing;

      expect(update).not.toHaveBeenCalled();
      expect(remove).toHaveBeenCalledTimes(1);
    });

    it.each(['save', 'delete'] as const)('404 al %s muestra "ya no existe"', async (action) => {
      update.mockRejectedValue(failure({ kind: 'not-found' }));
      remove.mockRejectedValue(failure({ kind: 'not-found' }));

      await expect(action === 'save' ? facade.save(data) : facade.remove()).resolves.toBe(false);

      expect(facade.notFound()).toBe('Este movimiento ya no existe.');
      expect(facade.transaction()).toBeNull();
      expect(facade.busy()).toBe(false);
    });

    it('400 al guardar expone los errores de campo', async () => {
      update.mockRejectedValue(failure({ kind: 'validation', fieldErrors: { date: 'fecha mal' } }));

      await facade.save(data);

      expect(facade.fieldErrors()).toEqual({ date: 'fecha mal' });
      expect(facade.formError()).toBe('Revisa los datos del formulario.');
      expect(facade.transaction()).toEqual(stored);
    });

    it('400 al borrar da un mensaje genérico sin errores de campo', async () => {
      remove.mockRejectedValue(failure({ kind: 'validation', fieldErrors: { date: 'x' } }));

      await facade.remove();

      expect(facade.formError()).toBe('No se ha podido eliminar el movimiento. Inténtalo de nuevo.');
      expect(facade.fieldErrors()).toEqual({});
      expect(facade.busy()).toBe(false);
    });

    it.each([
      ['save', 'No se han podido guardar los cambios. Inténtalo de nuevo.'],
      ['delete', 'No se ha podido eliminar el movimiento. Inténtalo de nuevo.'],
    ] as const)('500 al %s: mensaje propio y permite repetir', async (action, message) => {
      const run = () => (action === 'save' ? facade.save(data) : facade.remove());
      update.mockRejectedValueOnce(failure({ kind: 'unknown' }));
      remove.mockRejectedValueOnce(new Error('texto interno del back'));

      await expect(run()).resolves.toBe(false);
      expect(facade.formError()).toBe(message);

      await expect(run()).resolves.toBe(true);
      expect(facade.formError()).toBeNull();
    });

    it('404 de categoría al guardar marca el campo, recarga el catálogo y se puede limpiar', async () => {
      update.mockRejectedValue(failure({ kind: 'category-not-found' }));

      await facade.save(data);

      expect(list).toHaveBeenCalledTimes(2);
      expect(facade.fieldErrors().categoryCode).toBe('La categoría seleccionada ya no existe.');
      expect(facade.formError()).toBe('La categoría seleccionada ya no existe.');
      expect(facade.notFound()).toBeNull();
      facade.clearCategoryError();
      expect(facade.fieldErrors().categoryCode).toBeUndefined();
    });

    it('un guardado nuevo retira el aviso de éxito anterior', async () => {
      await facade.save(data);
      update.mockRejectedValue(failure({ kind: 'unknown' }));

      await facade.save(data);

      expect(facade.success()).toBe(false);
    });
  });
});
